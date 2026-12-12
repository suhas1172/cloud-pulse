import { ServerCrash, SearchX } from 'lucide-react';

export const EmptyState = ({
  title = 'No incidents found',
  description = 'Try adjusting your search or filter criteria, or log a new incident.',
  isError = false,
  actionLabel,
  onAction,
}) => {
  const Icon = isError ? ServerCrash : SearchX;

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 px-6 py-14 text-center">
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
          isError
            ? 'bg-rose-500/10 text-rose-500'
            : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
        }`}
      >
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
