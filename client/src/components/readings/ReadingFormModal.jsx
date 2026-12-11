import { AlertCircle, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getLocalTodayDate, SLOT_OPTIONS } from '../../utils/dateUtils.js';

function ReadingFormModal({
  isOpen,
  initialReading,
  onClose,
  onSubmit,
  isSubmitting,
  serverError,
  serverFieldErrors = {},
}) {
  const isEditing = Boolean(initialReading);
  const today = getLocalTodayDate();

  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState('MORNING_FASTING');
  const [value, setValue] = useState('');
  const [validationError, setValidationError] = useState('');
  const [clearedFields, setClearedFields] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialReading) {
      setDate(initialReading.date || today);
      setSlot(initialReading.slot || 'MORNING_FASTING');
      setValue(String(initialReading.value ?? ''));
    } else {
      setDate(today);
      setSlot('MORNING_FASTING');
      setValue('');
    }
    setValidationError('');
    setClearedFields({});
  }, [isOpen, initialReading, today]);

  useEffect(() => {
    setClearedFields({});
  }, [serverFieldErrors]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    if (!date) {
      return 'Please select a reading date.';
    }
    if (date > today) {
      return 'Future dates are not allowed.';
    }
    if (!slot) {
      return 'Please select a reading slot.';
    }
    const trimmed = String(value).trim();
    if (!trimmed) {
      return 'Glucose value is required.';
    }
    if (!/^\d+$/.test(trimmed)) {
      return 'Glucose value must be a whole number (no decimals or negatives).';
    }
    const num = Number(trimmed);
    if (num < 40 || num > 600) {
      return 'Glucose value must be between 40 and 600 mg/dL.';
    }
    return '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errorMsg = validate();
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }
    setValidationError('');
    onSubmit({
      date,
      slot,
      value: Number(String(value).trim()),
    });
  };

  const displayedError = validationError || serverError;
  const dateError = !clearedFields.date ? serverFieldErrors.date : '';
  const slotError = !clearedFields.slot ? serverFieldErrors.slot : '';
  const valueError = !clearedFields.value ? serverFieldErrors.value : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2
            id="reading-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            {isEditing ? 'Edit Glucose Reading' : 'Add Glucose Reading'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 break-words"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600" />
              <span className="min-w-0">{displayedError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reading-date"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Reading Date
            </label>
            <input
              id="reading-date"
              name="date"
              type="date"
              max={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setValidationError('');
                setClearedFields((prev) => ({ ...prev, date: true }));
              }}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              required
            />
            {dateError && (
              <p className="mt-1 text-xs font-medium text-rose-600 break-words">
                {dateError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reading-slot"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Reading Slot
            </label>
            <select
              id="reading-slot"
              name="slot"
              value={slot}
              onChange={(e) => {
                setSlot(e.target.value);
                setValidationError('');
                setClearedFields((prev) => ({ ...prev, slot: true }));
              }}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              required
            >
              {SLOT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {slotError && (
              <p className="mt-1 text-xs font-medium text-rose-600 break-words">
                {slotError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reading-value"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Glucose Value (mg/dL)
            </label>
            <input
              id="reading-value"
              name="value"
              type="number"
              inputMode="numeric"
              min="40"
              max="600"
              step="1"
              placeholder="e.g. 105"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setValidationError('');
                setClearedFields((prev) => ({ ...prev, value: true }));
              }}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              required
            />
            {valueError ? (
              <p className="mt-1 text-xs font-medium text-rose-600 break-words">
                {valueError}
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                Enter a whole number between 40 and 600 mg/dL.
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Reading'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReadingFormModal;
