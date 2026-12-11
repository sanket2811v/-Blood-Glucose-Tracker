import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Loader2,
  Plus,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import ReadingFormModal from '../components/readings/ReadingFormModal.jsx';
import ReportSummaryCards from '../components/reports/ReportSummaryCards.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createReading, getReadings } from '../services/readingService.js';
import { getMonthToDateReport } from '../services/reportService.js';
import {
  formatDisplayDate,
  getLocalTodayDate,
  getSlotLabel,
} from '../utils/dateUtils.js';
import { extractApiError } from '../utils/apiError.js';

function Dashboard() {
  const navigate = useNavigate();
  const { user, checkAuth } = useAuth();
  const today = getLocalTodayDate();

  const [mtdReport, setMtdReport] = useState(null);
  const [recentReadings, setRecentReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [notification, setNotification] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState('');
  const [formFieldErrors, setFormFieldErrors] = useState({});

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

  const loadDashboardData = useCallback(
    async (signal) => {
      setIsLoading(true);
      setLoadError('');
      try {
        const [reportRes, readingsRes] = await Promise.all([
          getMonthToDateReport(today, signal),
          getReadings({}, signal),
        ]);
        setMtdReport(reportRes.data || null);
        setRecentReadings((readingsRes.readings || []).slice(0, 5));
      } catch (err) {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return;
        }
        const redirected = await handleUnauthorized(err);
        if (!redirected) {
          const parsed = extractApiError(
            err,
            'Unable to load dashboard summary. Please try again.'
          );
          setLoadError(parsed.message);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [today, handleUnauthorized]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadDashboardData(controller.signal);
    return () => controller.abort();
  }, [loadDashboardData]);

  const handleAddReading = async (payload) => {
    setIsSubmitting(true);
    setFormServerError('');
    setFormFieldErrors({});
    try {
      await createReading(payload);
      setIsFormOpen(false);
      setNotification({
        type: 'success',
        message: 'Glucose reading saved successfully.',
      });
      await loadDashboardData();
    } catch (err) {
      const redirected = await handleUnauthorized(err);
      if (!redirected) {
        const parsed = extractApiError(
          err,
          'Unable to save glucose reading. Please try again.'
        );
        setFormServerError(parsed.message);
        setFormFieldErrors(parsed.fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Welcome & Quick Actions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-full px-3 py-1 mb-3">
                <Calendar className="h-3.5 w-3.5" />
                <span>{formatDisplayDate(today)}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 break-words">
                Welcome back, {user?.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Monitor your daily blood glucose readings and review your
                monthly progress.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFormServerError('');
                  setIsFormOpen(true);
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Reading
              </button>
              <Link
                to="/readings"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Activity className="h-4 w-4 text-teal-600" />
                View History
              </Link>
              <Link
                to="/reports"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <BarChart3 className="h-4 w-4 text-sky-600" />
                View Reports
              </Link>
            </div>
          </div>
        </section>

        {/* Notifications */}
        {notification && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{notification.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="text-xs font-semibold underline opacity-80 hover:opacity-100 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading / Error / Data */}
        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 flex flex-col items-center justify-center gap-3 text-slate-600">
            <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
            <p className="text-sm font-medium">Loading your overview...</p>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-start gap-3 text-rose-800">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{loadError}</p>
            </div>
            <button
              type="button"
              onClick={() => loadDashboardData()}
              className="min-h-[44px] rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 shrink-0"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Reading Summary */}
            <section className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <h2 className="text-lg font-bold text-slate-900">
                  Month-to-Date Summary
                </h2>
                {mtdReport && (
                  <p className="text-xs font-medium text-slate-500">
                    Reporting period: {mtdReport.startDate} to{' '}
                    {mtdReport.endDate}
                  </p>
                )}
              </div>

              {mtdReport && mtdReport.totalReadings > 0 ? (
                <ReportSummaryCards stats={mtdReport} />
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center">
                  <p className="text-sm font-medium text-slate-800">
                    No readings recorded yet for this month-to-date period.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add your first glucose reading to see your monthly average,
                    high, and low statistics.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormServerError('');
                      setIsFormOpen(true);
                    }}
                    className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                  >
                    <Plus className="h-4 w-4" />
                    Add Reading
                  </button>
                </div>
              )}
            </section>

            {/* Recent Readings */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Readings
                </h2>
                <Link
                  to="/readings"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700"
                >
                  <span>View all</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {recentReadings.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                  No glucose readings found yet. Click{' '}
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(true)}
                    className="font-semibold text-teal-600 hover:underline"
                  >
                    Add Reading
                  </button>{' '}
                  to log your first measurement.
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
                  {recentReadings.map((reading) => (
                    <div
                      key={reading.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 py-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {getSlotLabel(reading.slot)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDisplayDate(reading.date)}
                        </p>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-slate-900">
                          {reading.value}
                        </span>
                        <span className="text-xs text-slate-500">mg/dL</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <ReadingFormModal
        isOpen={isFormOpen}
        initialReading={null}
        onClose={() => {
          if (!isSubmitting) {
            setIsFormOpen(false);
            setFormServerError('');
            setFormFieldErrors({});
          }
        }}
        onSubmit={handleAddReading}
        isSubmitting={isSubmitting}
        serverError={formServerError}
        serverFieldErrors={formFieldErrors}
      />
    </AppLayout>
  );
}

export default Dashboard;
