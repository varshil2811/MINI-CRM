import { Award, CalendarClock, FileCheck2, Users, XCircle } from 'lucide-react';

const CARDS = [
  {
    key: 'total',
    filterValue: 'All',
    label: 'Total Candidates',
    icon: Users,
    iconBg: 'bg-slate-100 text-slate-700',
    ring: 'ring-slate-300',
  },
  {
    key: 'Applied',
    filterValue: 'Applied',
    label: 'Applied',
    icon: FileCheck2,
    iconBg: 'bg-blue-50 text-blue-600',
    ring: 'ring-blue-400',
  },
  {
    key: 'Interview',
    filterValue: 'Interview',
    label: 'Interview',
    icon: CalendarClock,
    iconBg: 'bg-amber-50 text-amber-600',
    ring: 'ring-amber-400',
  },
  {
    key: 'Selected',
    filterValue: 'Selected',
    label: 'Selected',
    icon: Award,
    iconBg: 'bg-emerald-50 text-emerald-600',
    ring: 'ring-emerald-400',
  },
  {
    key: 'Rejected',
    filterValue: 'Rejected',
    label: 'Rejected',
    icon: XCircle,
    iconBg: 'bg-rose-50 text-rose-600',
    ring: 'ring-rose-400',
  },
];

export default function StatsCards({ counts, activeStatus, onSelectStatus }) {
  return (
    <section aria-label="Candidate pipeline summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
      {CARDS.map((card) => {
        const Icon = card.icon;
        const isActive = activeStatus === card.filterValue;
        const value = counts?.[card.key] ?? 0;

        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectStatus(card.filterValue)}
            className={`group flex items-center justify-between rounded-xl border bg-white p-4 text-left shadow-sm transition hover:shadow ${
              isActive
                ? `border-transparent ring-2 ${card.ring}`
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                {value}
              </p>
            </div>
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg transition group-hover:scale-105 ${card.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </button>
        );
      })}
    </section>
  );
}
