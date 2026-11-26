import { Check } from 'lucide-react';
import { TICKET_STATUSES } from '../constants/ticketOptions';

export default function TicketLifecycleStepper({ status }) {
  const currentIndex = TICKET_STATUSES.indexOf(status);

  return (
    <div className="mt-5 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/80 px-4 py-3.5">
      <div className="flex items-center justify-between gap-2 overflow-x-auto">
        {TICKET_STATUSES.map((step, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step} className="flex flex-1 items-center min-w-[95px]">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isCompleted
                      ? 'bg-[#20BFA9] text-white'
                      : isCurrent
                        ? 'bg-[#7657E8] text-white ring-4 ring-[#7657E8]/20'
                        : 'bg-white text-[#77758E] border border-[#E9E5F1]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    idx + 1
                  )}
                </span>
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    isCurrent
                      ? 'text-[#25233D]'
                      : isCompleted
                        ? 'text-[#118C7B]'
                        : 'text-[#77758E]'
                  }`}
                >
                  {step}
                </span>
              </div>
              {idx < TICKET_STATUSES.length - 1 && (
                <div
                  className={`mx-2.5 h-0.5 flex-1 rounded-full ${
                    idx < currentIndex ? 'bg-[#20BFA9]' : 'bg-[#E9E5F1]'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
