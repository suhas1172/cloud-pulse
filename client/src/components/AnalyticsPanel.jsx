import { BarChart3, Layers } from 'lucide-react';

const SEVERITY_COLORS = {
  Critical: 'bg-rose-500',
  High: 'bg-amber-500',
  Medium: 'bg-sky-500',
  Low: 'bg-slate-400 dark:bg-slate-500',
};

const STATUS_COLORS = {
  Open: 'bg-rose-500',
  Investigating: 'bg-amber-500',
  Mitigated: 'bg-indigo-500',
  Resolved: 'bg-emerald-500',
};

export const AnalyticsPanel = ({ analytics, loading }) => {
  if (loading || !analytics) {
    return null;
  }

  const total = analytics.totalIncidents || 1;
  const severities = Object.entries(analytics.bySeverity || {});
  const statuses = Object.entries(analytics.byStatus || {});
  const services = analytics.byService || [];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Severity Distribution */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-sky-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Severity Breakdown
          </h3>
        </div>
        <div className="space-y-3">
          {severities.map(([level, count]) => {
            const pct = Math.round((count / total) * 100);
            return (
              <div key={level}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{level}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      SEVERITY_COLORS[level] || 'bg-sky-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workflow Status Distribution */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Workflow Pipeline
          </h3>
        </div>
        <div className="space-y-3">
          {statuses.map(([status, count]) => {
            const pct = Math.round((count / total) * 100);
            return (
              <div key={status}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{status}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      STATUS_COLORS[status] || 'bg-indigo-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Impacted Services */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="h-4 w-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Service Health Overview
          </h3>
        </div>
        {services.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">No service data yet.</p>
        ) : (
          <div className="space-y-2.5">
            {services.map((svc) => (
              <div
                key={svc.serviceName}
                className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {svc.serviceName}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {svc.active > 0 ? (
                    <span className="rounded-full bg-rose-500/15 px-2 py-0.5 font-medium text-rose-600 dark:text-rose-300">
                      {svc.active} active
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-medium text-emerald-600 dark:text-emerald-300">
                      Healthy
                    </span>
                  )}
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {svc.total} total
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
