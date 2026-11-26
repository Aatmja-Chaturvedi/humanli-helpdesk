import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No records match your current view.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D0EC] bg-[#F6F4FA]/60 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFEBFD] text-[#7657E8] shadow-xs">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-[#25233D]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#77758E]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
