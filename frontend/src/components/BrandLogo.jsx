export default function BrandLogo({ dark = true, compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7657E8] to-[#5B3FD1] shadow-lg shadow-[#7657E8]/30 ring-1 ring-white/15">
        <svg
          viewBox="0 0 28 28"
          fill="none"
          className="h-5.5 w-5.5"
          aria-hidden="true"
        >
          <path
            d="M6.5 7.5V20.5M21.5 7.5V20.5M6.5 14H21.5"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="21.5" cy="7.5" r="2.75" fill="#20BFA9" />
          <circle cx="6.5" cy="20.5" r="2.25" fill="#FF8B70" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`font-display text-sm font-extrabold tracking-wider ${
              dark ? 'text-white' : 'text-[#17143A]'
            }`}
          >
            HUMANLI
          </div>
          <div
            className={`text-[10.5px] font-semibold uppercase tracking-[0.18em] ${
              dark ? 'text-[#B8AEEC]' : 'text-[#7657E8]'
            }`}
          >
            Helpdesk
          </div>
        </div>
      )}
    </div>
  );
}
