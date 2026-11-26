import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scheduleRemoval = useCallback(
    (id, duration = 4500) => {
      const timer = setTimeout(() => removeToast(id), duration);
      timersRef.current.set(id, timer);
    },
    [removeToast]
  );

  const pauseRemoval = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      scheduleRemoval(id);
      return id;
    },
    [scheduleRemoval]
  );

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error'),
    info: (msg) => addToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const styles = {
            success: 'bg-white border-[#B8EDE5] text-[#25233D]',
            error: 'bg-white border-[#FFD4C9] text-[#25233D]',
            info: 'bg-white border-[#D9CFF8] text-[#25233D]',
          }[item.type];

          const Icon =
            item.type === 'success'
              ? CheckCircle2
              : item.type === 'error'
                ? AlertCircle
                : Info;

          const iconWrap =
            item.type === 'success'
              ? 'bg-[#E8F9F6] text-[#20BFA9]'
              : item.type === 'error'
                ? 'bg-[#FFF1ED] text-[#FF8B70]'
                : 'bg-[#EFEBFD] text-[#7657E8]';

          return (
            <div
              key={item.id}
              onMouseEnter={() => pauseRemoval(item.id)}
              onMouseLeave={() => scheduleRemoval(item.id, 3000)}
              onFocus={() => pauseRemoval(item.id)}
              onBlur={() => scheduleRemoval(item.id, 3000)}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-xl shadow-[#17143A]/10 transition-all duration-200 ${styles}`}
            >
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconWrap}`}>
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium leading-snug flex-1 pt-1">{item.message}</p>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-[#77758E] hover:bg-[#F6F4FA] hover:text-[#25233D] transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside a ToastProvider');
  }
  return ctx;
};
