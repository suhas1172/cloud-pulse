import mongoose from 'mongoose';
import { Incident } from '../models/Incident.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';

const SEVERITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

/**
 * GET /api/incidents
 * Supports filtering (status, severity, serviceName, search), sorting, and pagination.
 */
export const getIncidents = asyncHandler(async (req, res) => {
  const { status, severity, serviceName, search, sort, page, limit } = req.query;

  const filter = {};

  if (status && status !== 'All') {
    filter.status = status;
  }
  if (severity && severity !== 'All') {
    filter.severity = severity;
  }
  if (serviceName && serviceName !== 'All') {
    filter.serviceName = serviceName;
  }
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { description: regex }, { serviceName: regex }, { assignee: regex }];
  }

  const skip = (page - 1) * limit;
  const total = await Incident.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  let incidents;

  if (sort === 'severity') {
    // Use aggregation to sort deterministically by severity rank, then newest first
    incidents = await Incident.aggregate([
      { $match: filter },
      {
        $addFields: {
          severityRank: {
            $switch: {
              branches: [
                { case: { $eq: ['$severity', 'Critical'] }, then: SEVERITY_WEIGHT.Critical },
                { case: { $eq: ['$severity', 'High'] }, then: SEVERITY_WEIGHT.High },
                { case: { $eq: ['$severity', 'Medium'] }, then: SEVERITY_WEIGHT.Medium },
                { case: { $eq: ['$severity', 'Low'] }, then: SEVERITY_WEIGHT.Low },
              ],
              default: 0,
            },
          },
        },
      },
      { $sort: { severityRank: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      { $project: { severityRank: 0 } },
    ]);
  } else {
    const sortDirection = sort === 'oldest' ? 1 : -1;
    incidents = await Incident.find(filter)
      .sort({ createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  // Distinct service names for filter dropdowns
  const services = await Incident.distinct('serviceName');

  return sendResponse(res, {
    statusCode: 200,
    message: 'Incidents fetched successfully',
    data: incidents,
    meta: {
      total,
      page,
      limit,
      totalPages,
      services: services.sort(),
    },
  });
});

/**
 * GET /api/incidents/:id
 */
export const getIncidentById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid incident ID format');
  }

  const incident = await Incident.findById(id).lean();
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  return sendResponse(res, {
    statusCode: 200,
    message: 'Incident fetched successfully',
    data: incident,
  });
});

/**
 * POST /api/incidents
 */
export const createIncident = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    createdBy: req.user._id,
    notes: [
      {
        authorName: req.user.name,
        authorId: req.user._id,
        message: `Incident logged with severity ${req.body.severity} and status ${req.body.status || 'Open'}.`,
      },
    ],
  };

  const incident = await Incident.create(payload);

  return sendResponse(res, {
    statusCode: 201,
    message: 'Incident created successfully',
    data: incident,
  });
});

/**
 * PATCH /api/incidents/:id
 */
export const updateIncident = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid incident ID format');
  }

  const incident = await Incident.findById(id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  const previousStatus = incident.status;

  Object.assign(incident, req.body);

  if (req.body.status && req.body.status !== previousStatus) {
    incident.notes.push({
      authorName: req.user.name,
      authorId: req.user._id,
      message: `Status changed from ${previousStatus} to ${req.body.status}.`,
    });
  }

  await incident.save();

  return sendResponse(res, {
    statusCode: 200,
    message: 'Incident updated successfully',
    data: incident,
  });
});

/**
 * DELETE /api/incidents/:id
 */
export const deleteIncident = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid incident ID format');
  }

  const incident = await Incident.findByIdAndDelete(id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  return sendResponse(res, {
    statusCode: 200,
    message: 'Incident deleted successfully',
    data: { id: incident._id },
  });
});

/**
 * POST /api/incidents/:id/notes
 */
export const addIncidentNote = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid incident ID format');
  }

  const incident = await Incident.findById(id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  incident.notes.push({
    authorName: req.user.name,
    authorId: req.user._id,
    message: req.body.message,
  });

  await incident.save();

  return sendResponse(res, {
    statusCode: 201,
    message: 'Timeline note added',
    data: incident,
  });
});
