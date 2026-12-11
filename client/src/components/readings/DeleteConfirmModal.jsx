import { AlertTriangle, Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { formatDisplayDate, getSlotLabel } from '../../utils/dateUtils.js';

function DeleteConfirmModal({
  reading,
  onCancel,
  onConfirm,
  isDeleting,
}) {
  useEffect(() => {
    if (!reading) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [reading]);

  if (!reading) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="delete-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Delete Glucose Reading
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Are you sure you want to delete this reading? This action cannot be
              undone.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 space-y-1">
          <p>
            <span className="font-semibold text-slate-900">Date:</span>{' '}
            {formatDisplayDate(reading.date)}
          </p>
          <p>
            <span className="font-semibold text-slate-900">Slot:</span>{' '}
            {getSlotLabel(reading.slot)}
          </p>
          <p>
            <span className="font-semibold text-slate-900">Value:</span>{' '}
            {reading.value} mg/dL
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;
