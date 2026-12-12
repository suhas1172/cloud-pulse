import { Plus, RotateCcw, Search } from 'lucide-react';

const STATUS_OPTIONS = ['All', 'Open', 'Investigating', 'Mitigated', 'Resolved'];
const SEVERITY_OPTIONS = ['All', 'Critical', 'High', 'Medium', 'Low'];

export const FilterBar = ({
  filters,
  services = [],
  onFilterChange,
  onReset,
  onCreateClick,
}) => {
  const hasActiveFilters =
    filters.search ||
    filters.status !== 'All' ||
    filters.severity !== 'All' ||
    filters.serviceName !== 'All' ||
    filters.sort !== 'newest';

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {/* Search */}
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            placeholder="Search title, description, assignee..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>

        {/* Status Filter */}
        <select
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              Status: {opt}
            </option>
          ))}
        </select>

        {/* Severity Filter */}
        <select
          value={filters.severity}
          onChange={(e) => onFilterChange('severity', e.target.value)}
          aria-label="Filter by severity"
          className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          {SEVERITY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              Severity: {opt}
            </option>
          ))}
        </select>

        {/* Service & Sort combined or Service */}
        <div className="flex gap-2">
          <select
            value={filters.serviceName}
            onChange={(e) => onFilterChange('serviceName', e.target.value)}
            aria-label="Filter by service"
            className="w-1/2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="All">All Services</option>
            {services.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            aria-label="Sort incidents"
            className="w-1/2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="severity">Severity</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )}

        <button
          type="button"
          onClick={onCreateClick}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-sky-600/20 hover:bg-sky-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Log Incident
        </button>
      </div>
    </div>
  );
};
