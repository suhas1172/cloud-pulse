import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { SeverityBadge, StatusBadge } from './StatusBadge';

const STATUS_FLOW = ['Open', 'Investigating', 'Mitigated', 'Resolved'];

const formatRelativeDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const IncidentTable = ({
  incidents,
  loading,
  meta,
  onStatusChange,
  onEdit,
  onDelete,
  onPageChange,
}) => {
  if (loading) {
    return (
      <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3.5">Incident</th>
              <th className="px-4 py-3.5">Service</th>
              <th className="px-4 py-3.5">Severity</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Assignee</th>
              <th className="px-4 py-3.5">Created</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {incidents.map((inc) => (
              <tr
                key={inc._id}
                className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="px-5 py-4 max-w-xs">
                  <Link
                    to={`/incidents/${inc._id}`}
                    className="font-semibold text-slate-900 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors line-clamp-1"
                  >
                    {inc.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {inc.description}
                  </p>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {inc.serviceName}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <SeverityBadge severity={inc.severity} />
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={inc.status} />
                    <select
                      value={inc.status}
                      onChange={(e) => onStatusChange(inc._id, e.target.value)}
                      aria-label={`Change status for ${inc.title}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-1.5 py-1 text-xs text-slate-600 dark:text-slate-300 focus:border-sky-500 focus:outline-none"
                    >
                      {STATUS_FLOW.map((st) => (
                        <option key={st} value={st} className="dark:bg-slate-900">
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                  {inc.assignee || 'Unassigned'}
                </td>
                <td className="px-4 py-4 whitespace-nowrap font-mono text-xs text-slate-500 dark:text-slate-400">
                  {formatRelativeDate(inc.createdAt)}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      to={`/incidents/${inc._id}`}
                      title="View Details"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-sky-500 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onEdit(inc)}
                      title="Edit Incident"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-amber-500 transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(inc)}
                      title="Delete Incident"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-5 py-3 text-xs text-slate-600 dark:text-slate-400">
          <span>
            Showing page <strong className="text-slate-900 dark:text-white">{meta.page}</strong> of{' '}
            <strong className="text-slate-900 dark:text-white">{meta.totalPages}</strong> ({meta.total}{' '}
            total)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={meta.page <= 1}
              onClick={() => onPageChange(meta.page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-medium disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={meta.page >= meta.totalPages}
              onClick={() => onPageChange(meta.page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-medium disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
