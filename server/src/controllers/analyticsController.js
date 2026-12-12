import { Incident, INCIDENT_STATUSES, SEVERITY_LEVELS } from '../models/Incident.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';

/**
 * GET /api/analytics/summary
 * Computes live KPIs and severity/status/service distributions via MongoDB aggregation.
 */
export const getAnalyticsSummary = asyncHandler(async (_req, res) => {
  const [result] = await Incident.aggregate([
    {
      $facet: {
        overview: [
          {
            $group: {
              _id: null,
              totalIncidents: { $sum: 1 },
              activeCritical: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$severity', 'Critical'] },
                        { $ne: ['$status', 'Resolved'] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
              resolvedCount: {
                $sum: {
                  $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0],
                },
              },
              avgMttrMs: {
                $avg: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$status', 'Resolved'] },
                        { $ne: ['$resolvedAt', null] },
                      ],
                    },
                    { $subtract: ['$resolvedAt', '$createdAt'] },
                    null,
                  ],
                },
              },
            },
          },
        ],
        bySeverity: [
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ],
        byStatus: [
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ],
        byService: [
          {
            $group: {
              _id: '$serviceName',
              total: { $sum: 1 },
              active: {
                $sum: { $cond: [{ $ne: ['$status', 'Resolved'] }, 1, 0] },
              },
            },
          },
          { $sort: { total: -1 } },
          { $limit: 6 },
        ],
      },
    },
  ]);

  const overview = result?.overview?.[0] || {
    totalIncidents: 0,
    activeCritical: 0,
    resolvedCount: 0,
    avgMttrMs: null,
  };

  const totalIncidents = overview.totalIncidents || 0;
  const resolvedCount = overview.resolvedCount || 0;
  const resolutionRate =
    totalIncidents > 0 ? Math.round((resolvedCount / totalIncidents) * 100) : 0;
  const mttrMinutes =
    overview.avgMttrMs !== null && overview.avgMttrMs !== undefined
      ? Math.max(1, Math.round(overview.avgMttrMs / 60000))
      : 0;

  const severityMap = Object.fromEntries(SEVERITY_LEVELS.map((lvl) => [lvl, 0]));
  for (const item of result?.bySeverity || []) {
    if (item._id in severityMap) {
      severityMap[item._id] = item.count;
    }
  }

  const statusMap = Object.fromEntries(INCIDENT_STATUSES.map((st) => [st, 0]));
  for (const item of result?.byStatus || []) {
    if (item._id in statusMap) {
      statusMap[item._id] = item.count;
    }
  }

  const byService = (result?.byService || []).map((svc) => ({
    serviceName: svc._id,
    total: svc.total,
    active: svc.active,
  }));

  return sendResponse(res, {
    statusCode: 200,
    message: 'Analytics summary computed',
    data: {
      totalIncidents,
      activeCritical: overview.activeCritical || 0,
      resolvedCount,
      resolutionRate,
      mttrMinutes,
      bySeverity: severityMap,
      byStatus: statusMap,
      byService,
    },
  });
});
