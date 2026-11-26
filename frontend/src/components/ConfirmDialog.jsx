import { useEffect, useId, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * Accessible confirmation modal built on the native <dialog> element.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onCancel();
  };

  const confirmClasses =
    variant === 'danger'
      ? 'bg-[#FF8B70] hover:bg-[#F27659] focus-visible:ring-[#FF8B70] text-white'
      : 'bg-[#7657E8] hover:bg-[#6242D6] focus-visible:ring-[#7657E8] text-white';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#E9E5F1] bg-white p-6 shadow-2xl shadow-[#17143A]/20"
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            variant === 'danger'
              ? 'bg-[#FFF1ED] text-[#FF8B70]'
              : 'bg-[#EFEBFD] text-[#7657E8]'
          }`}
        >
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <h1 id={titleId} className="font-display text-base font-bold text-[#25233D]">
            {title}
          </h1>
          <p id={descId} className="mt-1.5 text-sm text-[#77758E] leading-relaxed">
            {message}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          autoFocus
          disabled={loading}
          onClick={onCancel}
          className="rounded-xl border border-[#E9E5F1] bg-white px-4 py-2 text-sm font-semibold text-[#25233D] hover:bg-[#F6F4FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8] disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className={`rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-60 ${confirmClasses}`}
        >
          {loading ? 'Processing...' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
