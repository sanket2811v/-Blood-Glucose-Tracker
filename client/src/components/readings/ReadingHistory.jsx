import { Activity, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatDisplayDate, getSlotLabel } from '../../utils/dateUtils.js';

function getGlucoseStatus(value) {
  if (value < 70) {
    return {
      label: 'Low',
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  if (value <= 140) {
    return {
      label: 'In Range',
      classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  }
  return {
    label: 'Elevated',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
  };
}

function ReadingHistory({
  readings,
  isLoading,
  hasActiveFilter,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onClearFilter,
}) {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Loading your glucose readings...</p>
      </div>
    );
  }

  if (!readings.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 sm:p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-3">
          <Activity className="h-6 w-6" />
        </div>
        <p className="text-sm sm:text-base font-medium text-slate-800 max-w-md mx-auto">
          {hasActiveFilter
            ? 'No glucose readings match the selected date filter.'
            : 'No glucose readings found. Add your first reading to start tracking your glucose levels.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onClearFilter}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear Filters
            </button>
          )}
          <button
            type="button"
            onClick={onAddClick}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Add Reading
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile & small tablet card view (no horizontal overflow at 320px) */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {readings.map((reading) => {
          const status = getGlucoseStatus(reading.value);
          return (
            <article
              key={reading.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    {formatDisplayDate(reading.date)}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                    {getSlotLabel(reading.slot)}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0 ${status.classes}`}
                >
                  {status.label}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-slate-900">
                    {reading.value}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    mg/dL
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEditClick(reading)}
                    aria-label={`Edit reading for ${reading.date} ${getSlotLabel(reading.slot)}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-4 w-4 text-slate-500" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteClick(reading)}
                    aria-label={`Delete reading for ${reading.date} ${getSlotLabel(reading.slot)}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100/70"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop & larger tablet table view */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Reading Slot</th>
              <th className="px-5 py-3.5">Glucose Level</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {readings.map((reading) => {
              const status = getGlucoseStatus(reading.value);
              return (
                <tr
                  key={reading.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="px-5 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                    {formatDisplayDate(reading.date)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {getSlotLabel(reading.slot)}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                    {reading.value}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      mg/dL
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.classes}`}
                    >
                      {status.label}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditClick(reading)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5 text-slate-500" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteClick(reading)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/60 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100/70"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default ReadingHistory;
