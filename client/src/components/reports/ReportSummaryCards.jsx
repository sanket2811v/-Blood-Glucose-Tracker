import { Activity, ArrowDown, ArrowUp, TrendingUp } from 'lucide-react';

function StatCard({ label, value, unit, icon: Icon, iconClasses }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </span>
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconClasses}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl sm:text-3xl font-bold text-slate-900">
          {value !== null && value !== undefined ? value : '—'}
        </span>
        {unit && value !== null && value !== undefined && (
          <span className="text-xs font-medium text-slate-500">{unit}</span>
        )}
      </div>
    </div>
  );
}

function ReportSummaryCards({ stats }) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatCard
        label="Total Readings"
        value={stats.totalReadings}
        icon={Activity}
        iconClasses="bg-teal-50 text-teal-600"
      />
      <StatCard
        label="Average Reading"
        value={stats.averageReading}
        unit="mg/dL"
        icon={TrendingUp}
        iconClasses="bg-sky-50 text-sky-600"
      />
      <StatCard
        label="Highest Reading"
        value={stats.highestReading}
        unit="mg/dL"
        icon={ArrowUp}
        iconClasses="bg-rose-50 text-rose-600"
      />
      <StatCard
        label="Lowest Reading"
        value={stats.lowestReading}
        unit="mg/dL"
        icon={ArrowDown}
        iconClasses="bg-amber-50 text-amber-600"
      />
    </div>
  );
}

export default ReportSummaryCards;
