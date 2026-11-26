import {
  STATUS_STYLES,
  STATUS_DOT_STYLES,
  PRIORITY_STYLES,
  EVENT_STYLES,
} from '../constants/ticketOptions';

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-[#F6F4FA] text-[#77758E] ring-1 ring-[#E9E5F1]';
  const dot = STATUS_DOT_STYLES[status] || 'bg-[#77758E]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const cls = PRIORITY_STYLES[priority] || 'bg-[#F6F4FA] text-[#77758E] ring-1 ring-[#E9E5F1]';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${cls}`}
    >
      {priority}
    </span>
  );
}

export function EventBadge({ eventType }) {
  const cls = EVENT_STYLES[eventType] || 'bg-[#F6F4FA] text-[#77758E] ring-1 ring-[#E9E5F1]';
  const label = eventType?.replaceAll('_', ' ') || eventType;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${cls}`}
    >
      {label}
    </span>
  );
}
