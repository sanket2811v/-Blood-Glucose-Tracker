import {
  Activity,
  AlertCircle,
  BarChart3,
  Calendar,
  Loader2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import ReportSummaryCards from '../components/reports/ReportSummaryCards.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
} from '../services/reportService.js';
import {
  formatDisplayDate,
  getLocalTodayDate,
  getSlotLabel,
} from '../utils/dateUtils.js';
import { extractApiError } from '../utils/apiError.js';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily Report' },
  { id: 'mtd', label: 'Month-to-Date' },
  { id: 'previous', label: 'Previous Month' },
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function Reports() {
  const navigate = useNavigate();
  const { checkAuth } = useAuth();
  const today = getLocalTodayDate();

  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState(today);
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const abortRef = useRef(null);

  const handleUnauthorized = useCallback(
    async (err) => {
      if (err?.response?.status === 401) {
        await checkAuth();
        navigate('/login', { replace: true });
        return true;
      }
      return false;
    },
    [checkAuth, navigate]
  );

  const loadReport = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError('');

    try {
      let response;
      if (activeTab === 'daily') {
        response = await getDailyReport(selectedDate, controller.signal);
      } else if (activeTab === 'mtd') {
        response = await getMonthToDateReport(selectedDate, controller.signal);
      } else {
        response = await getPreviousMonthReport(controller.signal);
      }
      setReport(response.data || null);
    } catch (err) {
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
        return;
      }
      const redirected = await handleUnauthorized(err);
      if (!redirected) {
        const parsed = extractApiError(
          err,
          'Unable to load report data. Please try again.'
        );
        setError(parsed.message);
      }
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  }, [activeTab, selectedDate, handleUnauthorized]);

  useEffect(() => {
    loadReport();
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [loadReport]);

  const getPeriodDescription = () => {
    if (!report) return '';
    if (report.reportType === 'DAILY') {
      return `Date: ${formatDisplayDate(report.date)}`;
    }
    if (report.reportType === 'MONTH_TO_DATE') {
      return `Period: ${report.startDate} to ${report.endDate}`;
    }
    if (report.reportType === 'PREVIOUS_MONTH') {
      const monthLabel = MONTH_NAMES[(report.month || 1) - 1] || report.month;
      return `${monthLabel} ${report.year} (${report.startDate} to ${report.endDate})`;
    }
    return '';
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Glucose Reports
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Review daily, month-to-date, and previous-month glucose summaries.
            </p>
          </div>
        </div>

        {/* Report Type Tabs & Date Selector */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div
              role="tablist"
              aria-label="Report type"
              className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1"
            >
              {REPORT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] flex-1 sm:flex-none rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab !== 'previous' && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label
                  htmlFor="report-date"
                  className="text-xs font-semibold text-slate-600"
                >
                  {activeTab === 'daily' ? 'Select Date:' : 'End Date (MTD):'}
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="report-date"
                    type="date"
                    max={today}
                    value={selectedDate}
                    onChange={(e) => {
                      if (e.target.value) setSelectedDate(e.target.value);
                    }}
                    className="w-full sm:w-auto min-h-[44px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>
            )}
          </div>

          {report && !isLoading && !error && (
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 pt-2 border-t border-slate-100">
              <BarChart3 className="h-4 w-4 text-teal-600 shrink-0" />
              <span>{getPeriodDescription()}</span>
            </div>
          )}
        </section>

        {/* Loading / Error / Report Content */}
        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 flex flex-col items-center justify-center gap-3 text-slate-600">
            <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
            <p className="text-sm font-medium">Generating report...</p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-start gap-3 text-rose-800">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadReport}
              className="min-h-[44px] rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 shrink-0"
            >
              Retry
            </button>
          </div>
        ) : report ? (
          <>
            <ReportSummaryCards stats={report} />

            {report.readings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-3">
                  <Activity className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium text-slate-800">
                  No glucose readings recorded for this reporting period.
                </p>
              </div>
            ) : (
              <section className="space-y-3">
                <h2 className="text-base font-bold text-slate-900">
                  Readings in Period ({report.totalReadings})
                </h2>

                {/* Mobile cards */}
                <div className="grid grid-cols-1 gap-3 md:hidden">
                  {report.readings.map((reading) => (
                    <div
                      key={reading.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          {formatDisplayDate(reading.date)}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {getSlotLabel(reading.slot)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-lg font-bold text-slate-900">
                          {reading.value}
                        </span>{' '}
                        <span className="text-xs text-slate-500">mg/dL</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop table */}
                <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-600">
                        <th className="px-5 py-3.5">Date</th>
                        <th className="px-5 py-3.5">Reading Slot</th>
                        <th className="px-5 py-3.5 text-right">
                          Glucose Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {report.readings.map((reading) => (
                        <tr
                          key={reading.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-5 py-3.5 font-medium text-slate-900">
                            {formatDisplayDate(reading.date)}
                          </td>
                          <td className="px-5 py-3.5 text-slate-700">
                            {getSlotLabel(reading.slot)}
                          </td>
                          <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                            {reading.value}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              mg/dL
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        ) : null}
      </div>
    </AppLayout>
  );
}

export default Reports;
