export function StatCardsSkeleton({ count = 4 }) {
  return (
    <div
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
        count === 5 ? 'lg:grid-cols-5' : 'xl:grid-cols-4'
      }`}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-[#E9E5F1] bg-white p-5 shadow-xs animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-3 flex-1">
              <div className="h-3 w-24 rounded-full bg-[#EFEBFD]" />
              <div className="h-8 w-16 rounded-lg bg-[#F6F4FA]" />
            </div>
            <div className="h-11 w-11 rounded-xl bg-[#EFEBFD]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-[#E9E5F1] bg-white" aria-hidden="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4 animate-pulse">
          <div className="space-y-2 flex-1">
            <div className="h-4 w-2/3 max-w-sm rounded-md bg-[#F6F4FA]" />
            <div className="h-3 w-32 rounded-md bg-[#EFEBFD]/70" />
          </div>
          <div className="hidden sm:block h-6 w-20 rounded-full bg-[#EFEBFD]" />
          <div className="h-6 w-20 rounded-full bg-[#F6F4FA]" />
          <div className="h-8 w-16 rounded-lg bg-[#EFEBFD]/60" />
        </div>
      ))}
    </div>
  );
}

export function TicketDetailsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-hidden="true">
      <div className="h-5 w-36 rounded-md bg-[#EFEBFD]" />
      <div className="rounded-2xl border border-[#E9E5F1] bg-white p-6 sm:p-8 space-y-5">
        <div className="flex gap-2">
          <div className="h-6 w-24 rounded-full bg-[#EFEBFD]" />
          <div className="h-6 w-20 rounded-full bg-[#FFF1ED]" />
        </div>
        <div className="h-8 w-3/4 rounded-lg bg-[#F6F4FA]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="h-16 rounded-xl bg-[#F6F4FA]" />
          <div className="h-16 rounded-xl bg-[#F6F4FA]" />
          <div className="h-16 rounded-xl bg-[#F6F4FA]" />
        </div>
        <div className="h-28 rounded-xl bg-[#F6F4FA]" />
      </div>
    </div>
  );
}
