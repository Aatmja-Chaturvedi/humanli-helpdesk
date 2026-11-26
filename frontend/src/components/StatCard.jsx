export default function StatCard({ title, value, icon: Icon, accent = 'violet', subtitle }) {
  const accents = {
    indigo: {
      iconBg: 'bg-[#17143A] text-white shadow-sm shadow-[#17143A]/20',
      bar: 'bg-[#17143A]',
    },
    violet: {
      iconBg: 'bg-[#EFEBFD] text-[#7657E8]',
      bar: 'bg-[#7657E8]',
    },
    coral: {
      iconBg: 'bg-[#FFF1ED] text-[#FF8B70]',
      bar: 'bg-[#FF8B70]',
    },
    mint: {
      iconBg: 'bg-[#E8F9F6] text-[#20BFA9]',
      bar: 'bg-[#20BFA9]',
    },
  };

  const style = accents[accent] || accents.violet;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#E9E5F1] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#17143A]/5">
      <div className={`absolute inset-x-0 top-0 h-1 ${style.bar} opacity-80`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#77758E]">
            {title}
          </p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#25233D] tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs font-medium text-[#77758E]">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.iconBg}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
