import { Calendar, Filter, X } from 'lucide-react';
import { useState } from 'react';
import { getLocalTodayDate } from '../../utils/dateUtils.js';

function ReadingFilters({ activeFilters, onApply, onClear, totalCount }) {
  const today = getLocalTodayDate();
  const [filterMode, setFilterMode] = useState('date');
  const [specificDate, setSpecificDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');

  const hasActiveFilter = Boolean(
    activeFilters.date || activeFilters.startDate || activeFilters.endDate
  );

  const handleApply = (e) => {
    e.preventDefault();
    setError('');

    if (filterMode === 'date') {
      if (!specificDate) {
        setError('Please select a date to filter.');
        return;
      }
      onApply({ date: specificDate });
      return;
    }

    if (!startDate && !endDate) {
      setError('Please select a start date, end date, or both.');
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    onApply({
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  };

  const handleClear = () => {
    setSpecificDate('');
    setStartDate('');
    setEndDate('');
    setError('');
    onClear();
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-teal-600 shrink-0" />
          <span className="text-sm font-semibold text-slate-800">
            Filter Readings
          </span>
          <span className="inline-flex items-center rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {totalCount} {totalCount === 1 ? 'record' : 'records'}
          </span>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setFilterMode('date');
              setError('');
            }}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
              filterMode === 'date'
                ? 'bg-teal-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Specific Date
          </button>
          <button
            type="button"
            onClick={() => {
              setFilterMode('range');
              setError('');
            }}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
              filterMode === 'range'
                ? 'bg-teal-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Date Range
          </button>
        </div>
      </div>

      <form onSubmit={handleApply} className="space-y-3">
        {filterMode === 'date' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="sm:col-span-2">
              <label
                htmlFor="filter-specific-date"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Select Date
              </label>
              <div className="relative">
                <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="filter-specific-date"
                  type="date"
                  max={today}
                  value={specificDate}
                  onChange={(e) => setSpecificDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-none min-h-[44px] rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                Apply
              </button>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <X className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label
                htmlFor="filter-start-date"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Start Date
              </label>
              <input
                id="filter-start-date"
                type="date"
                max={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <div>
              <label
                htmlFor="filter-end-date"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                End Date
              </label>
              <input
                id="filter-end-date"
                type="date"
                max={today}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-none min-h-[44px] rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                Apply
              </button>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <X className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs font-medium text-rose-600">{error}</p>
        )}

        {hasActiveFilter && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600">
            <span className="font-medium text-slate-700">Active filter:</span>
            {activeFilters.date && (
              <span className="rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-teal-800">
                Date: {activeFilters.date}
              </span>
            )}
            {(activeFilters.startDate || activeFilters.endDate) && (
              <span className="rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-teal-800">
                Range: {activeFilters.startDate || '...'} to{' '}
                {activeFilters.endDate || '...'}
              </span>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

export default ReadingFilters;
