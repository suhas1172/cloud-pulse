import { Activity, AlertOctagon, CheckCircle2, Clock } from 'lucide-react';

const formatMttr = (minutes) => {
  if (!minutes) return '—';
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem ? `${hrs}h ${rem}m` : `${hrs}h`;
};

export const KPICards = ({ analytics, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Incidents',
      value: analytics?.totalIncidents ?? 0,
      subtext: 'All tracked events',
      icon: Activity,
      accent: 'text-sky-500 bg-sky-500/10',
    },
    {
      label: 'Active Critical',
      value: analytics?.activeCritical ?? 0,
      subtext: 'Unresolved P1 alerts',
      icon: AlertOctagon,
      accent:
        (analytics?.activeCritical ?? 0) > 0
          ? 'text-rose-500 bg-rose-500/10'
          : 'text-emerald-500 bg-emerald-500/10',
    },
    {
      label: 'Mean Time to Resolve',
      value: formatMttr(analytics?.mttrMinutes),
      subtext: 'Avg across resolved',
      icon: Clock,
      accent: 'text-amber-500 bg-amber-500/10',
    },
    {
      label: 'Resolution Rate',
      value: `${analytics?.resolutionRate ?? 0}%`,
      subtext: `${analytics?.resolvedCount ?? 0} resolved incidents`,
      icon: CheckCircle2,
      accent: 'text-emerald-500 bg-emerald-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 p-5 shadow-sm transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {card.value}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.subtext}</p>
          </div>
        );
      })}
    </div>
  );
};
