import { AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout.jsx';
import DeleteConfirmModal from '../components/readings/DeleteConfirmModal.jsx';
import ReadingFilters from '../components/readings/ReadingFilters.jsx';
import ReadingFormModal from '../components/readings/ReadingFormModal.jsx';
import ReadingHistory from '../components/readings/ReadingHistory.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  createReading,
  deleteReading,
  getReadings,
  updateReading,
} from '../services/readingService.js';
import { extractApiError } from '../utils/apiError.js';

function Readings() {
  const navigate = useNavigate();
  const { checkAuth } = useAuth();

  const [readings, setReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filters, setFilters] = useState({});

  const [notification, setNotification] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState('');
  const [formFieldErrors, setFormFieldErrors] = useState({});

  const [deletingReading, setDeletingReading] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const abortControllerRef = useRef(null);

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

  const fetchReadings = useCallback(
    async (activeFilters) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setLoadError('');
      try {
        const data = await getReadings(activeFilters, controller.signal);
        setReadings(data.readings || []);
      } catch (err) {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return;
        }
        const redirected = await handleUnauthorized(err);
        if (!redirected) {
          const parsed = extractApiError(err, 'Failed to load glucose readings.');
          setLoadError(parsed.message);
        }
      } finally {
        if (abortControllerRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    fetchReadings(filters);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchReadings, filters]);

  const openAddModal = () => {
    setEditingReading(null);
    setFormServerError('');
    setFormFieldErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (reading) => {
    setEditingReading(reading);
    setFormServerError('');
    setFormFieldErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmittingForm) return;
    setIsFormOpen(false);
    setEditingReading(null);
    setFormServerError('');
    setFormFieldErrors({});
  };

  const handleFormSubmit = async (payload) => {
    setIsSubmittingForm(true);
    setFormServerError('');
    setFormFieldErrors({});
    try {
      if (editingReading) {
        await updateReading(editingReading.id, payload);
        setNotification({
          type: 'success',
          message: 'Glucose reading updated successfully.',
        });
      } else {
        await createReading(payload);
        setNotification({
          type: 'success',
          message: 'Glucose reading saved successfully.',
        });
      }
      setIsFormOpen(false);
      setEditingReading(null);
      await fetchReadings(filters);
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
      setIsSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingReading) return;
    setIsDeleting(true);
    try {
      await deleteReading(deletingReading.id);
      setDeletingReading(null);
      setNotification({
        type: 'success',
        message: 'Glucose reading deleted successfully.',
      });
      await fetchReadings(filters);
    } catch (err) {
      const redirected = await handleUnauthorized(err);
      if (!redirected) {
        setDeletingReading(null);
        setNotification({
          type: 'error',
          message:
            err.response?.data?.message || 'Failed to delete glucose reading.',
        });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilter = Boolean(
    filters.date || filters.startDate || filters.endDate
  );

  return (
    <AppLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Glucose Readings
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              View, filter, edit, and manage your recorded glucose measurements.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Reading
          </button>
        </div>

        {notification && (
          <div
            role={notification.type === 'error' ? 'alert' : 'status'}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              notification.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {notification.type === 'error' ? (
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              )}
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

        <ReadingFilters
          activeFilters={filters}
          totalCount={readings.length}
          onApply={(nextFilters) => {
            setNotification(null);
            setFilters(nextFilters);
          }}
          onClear={() => {
            setNotification(null);
            setFilters({});
          }}
        />

        {loadError ? (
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
              onClick={() => fetchReadings(filters)}
              className="min-h-[44px] rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 shrink-0"
            >
              Retry
            </button>
          </div>
        ) : (
          <ReadingHistory
            readings={readings}
            isLoading={isLoading}
            hasActiveFilter={hasActiveFilter}
            onAddClick={openAddModal}
            onEditClick={openEditModal}
            onDeleteClick={(reading) => setDeletingReading(reading)}
            onClearFilter={() => setFilters({})}
          />
        )}
      </div>

      <ReadingFormModal
        isOpen={isFormOpen}
        initialReading={editingReading}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        serverFieldErrors={formFieldErrors}
      />

      <DeleteConfirmModal
        reading={deletingReading}
        onCancel={() => {
          if (!isDeleting) setDeletingReading(null);
        }}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </AppLayout>
  );
}

export default Readings;
