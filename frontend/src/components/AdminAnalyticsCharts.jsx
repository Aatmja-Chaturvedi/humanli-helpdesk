import { BarChart3, PieChart } from 'lucide-react';

const STATUS_COLORS = {
  Open: '#7657E8',
  'In Progress': '#FF8B70',
  Resolved: '#20BFA9',
  Closed: '#77758E',
};

const PRIORITY_COLORS = {
  Low: '#A8A3C2',
  Medium: '#7657E8',
  High: '#FF8B70',
  Urgent: '#17143A',
};

export default function AdminAnalyticsCharts({ analytics }) {
  if (!analytics) return null;

  const {
    resolutionRate = 0,
    byStatus = [],
    byPriority = [],
    byCategory = [],
  } = analytics;

  const statusTotal = byStatus.reduce((sum, s) => sum + s.count, 0);
  const categoryMax = Math.max(1, ...byCategory.map((c) => c.count));
  const priorityTotal = Math.max(1, byPriority.reduce((sum, p) => sum + p.count, 0));

  // Build SVG donut segments
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const segments = byStatus
    .filter((s) => s.count > 0)
    .map((item) => {
      const fraction = statusTotal > 0 ? item.count / statusTotal : 0;
      const strokeLength = fraction * circumference;
      const segment = {
        ...item,
        color: STATUS_COLORS[item.label] || '#7657E8',
        dashArray: `${strokeLength} ${circumference - strokeLength}`,
        dashOffset: -cumulativeOffset,
      };
      cumulativeOffset += strokeLength;
      return segment;
    });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Status Distribution Donut Chart */}
      <section className="rounded-2xl border border-[#E9E5F1] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E9E5F1] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFEBFD] text-[#7657E8]">
              <PieChart className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#25233D]">
                Ticket Status Distribution
              </h2>
              <p className="text-xs text-[#77758E]">Live breakdown from MongoDB</p>
            </div>
          </div>
          <span className="rounded-full bg-[#E8F9F6] px-3 py-1 text-xs font-bold text-[#118C7B]">
            {resolutionRate}% Resolved
          </span>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-8">
          <div className="relative h-40 w-40 shrink-0">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label="Ticket status breakdown chart">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F6F4FA"
                strokeWidth="16"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-500"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-2xl font-extrabold text-[#25233D] tabular-nums">
                {statusTotal}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                Tickets
              </span>
            </div>
          </div>

          <div className="grid flex-1 w-full grid-cols-2 gap-3">
            {byStatus.map((item) => {
              const pct =
                statusTotal > 0 ? Math.round((item.count / statusTotal) * 100) : 0;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 p-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: STATUS_COLORS[item.label] }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-[#77758E]">
                      {item.label}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between">
                    <span className="font-display text-lg font-bold text-[#25233D] tabular-nums">
                      {item.count}
                    </span>
                    <span className="text-xs font-semibold text-[#77758E] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Category & Priority Breakdown Bars */}
      <section className="rounded-2xl border border-[#E9E5F1] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E9E5F1] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF1ED] text-[#FF8B70]">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#25233D]">
                Category &amp; Priority Volume
              </h2>
              <p className="text-xs text-[#77758E]">Distribution across support queues</p>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3.5">
          {byCategory.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#77758E]">
              No category data available yet.
            </p>
          ) : (
            byCategory.map((cat) => {
              const widthPct = Math.round((cat.count / categoryMax) * 100);
              return (
                <div key={cat.label}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#25233D]">{cat.label}</span>
                    <span className="text-[#77758E] tabular-nums">{cat.count}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F6F4FA]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7657E8] to-[#20BFA9] transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-6 border-t border-[#E9E5F1] pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#77758E]">
            Priority Mix
          </p>
          <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-[#F6F4FA]">
            {byPriority.map((p) => {
              const pct = (p.count / priorityTotal) * 100;
              if (pct === 0) return null;
              return (
                <div
                  key={p.label}
                  title={`${p.label}: ${p.count}`}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: PRIORITY_COLORS[p.label],
                  }}
                />
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
            {byPriority.map((p) => (
              <div key={p.label} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PRIORITY_COLORS[p.label] }}
                  aria-hidden="true"
                />
                <span className="font-medium text-[#77758E]">{p.label}:</span>
                <span className="font-bold text-[#25233D] tabular-nums">{p.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
