import { AlertOctagon, AlertTriangle, CheckCircle2, Clock, Info, ShieldAlert } from 'lucide-react';

const SEVERITY_STYLES = {
  Critical: {
    classes:
      'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    icon: AlertOctagon,
  },
  High: {
    classes:
      'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    icon: AlertTriangle,
  },
  Medium: {
    classes:
      'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    icon: Info,
  },
  Low: {
    classes:
      'bg-slate-500/15 text-slate-700 border-slate-500/30 dark:bg-slate-500/20 dark:text-slate-300 dark:border-slate-500/30',
    icon: Info,
  },
};

const STATUS_STYLES = {
  Open: {
    classes:
      'bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-rose-300 dark:border-rose-500/30',
    icon: ShieldAlert,
  },
  Investigating: {
    classes:
      'bg-amber-500/10 text-amber-700 border-amber-500/25 dark:text-amber-300 dark:border-amber-500/30',
    icon: Clock,
  },
  Mitigated: {
    classes:
      'bg-indigo-500/10 text-indigo-700 border-indigo-500/25 dark:text-indigo-300 dark:border-indigo-500/30',
    icon: ShieldAlert,
  },
  Resolved: {
    classes:
      'bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300 dark:border-emerald-500/30',
    icon: CheckCircle2,
  },
};

export const SeverityBadge = ({ severity }) => {
  const cfg = SEVERITY_STYLES[severity] || SEVERITY_STYLES.Low;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {severity}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const cfg = STATUS_STYLES[status] || STATUS_STYLES.Open;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
};
