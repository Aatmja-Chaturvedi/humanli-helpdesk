import { Search, RotateCcw, ChevronDown } from 'lucide-react';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../constants/ticketOptions';

export default function TicketFilters({
  filters,
  onChange,
  onReset,
  showSort = true,
}) {
  const selectClasses =
    'w-full appearance-none rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/70 py-2.5 pl-3.5 pr-9 text-sm font-medium text-[#25233D] transition-colors hover:border-[#7657E8]/40 focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15';

  return (
    <search className="rounded-2xl border border-[#E9E5F1] bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="ticket-search" className="sr-only">
            Search tickets
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
              aria-hidden="true"
            />
            <input
              id="ticket-search"
              type="search"
              name="search"
              value={filters.search}
              onChange={(e) => onChange('search', e.target.value)}
              placeholder="Search tickets by title or description..."
              spellCheck={false}
              className="w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/70 py-2.5 pl-10 pr-3.5 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors hover:border-[#7657E8]/40 focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
            />
          </div>
        </div>

        <div className="relative">
          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            name="status"
            value={filters.status}
            onChange={(e) => onChange('status', e.target.value)}
            className={selectClasses}
          >
            <option value="">All Statuses</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <label htmlFor="filter-priority" className="sr-only">
            Filter by priority
          </label>
          <select
            id="filter-priority"
            name="priority"
            value={filters.priority}
            onChange={(e) => onChange('priority', e.target.value)}
            className={selectClasses}
          >
            <option value="">All Priorities</option>
            {TICKET_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <label htmlFor="filter-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="filter-category"
            name="category"
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            className={selectClasses}
          >
            <option value="">All Categories</option>
            {TICKET_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
            aria-hidden="true"
          />
        </div>

        <div className="flex items-center gap-2">
          {showSort && (
            <div className="relative flex-1">
              <label htmlFor="sort-tickets" className="sr-only">
                Sort tickets
              </label>
              <select
                id="sort-tickets"
                name="sort"
                value={`${filters.sortBy}:${filters.order}`}
                onChange={(e) => {
                  const [sortBy, order] = e.target.value.split(':');
                  onChange('sort', { sortBy, order });
                }}
                className={selectClasses}
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="createdAt:asc">Oldest First</option>
                <option value="updatedAt:desc">Recently Updated</option>
                <option value="priority:desc">Highest Priority</option>
                <option value="priority:asc">Lowest Priority</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
                aria-hidden="true"
              />
            </div>
          )}

          <button
            type="button"
            onClick={onReset}
            title="Reset filters"
            aria-label="Reset filters"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9E5F1] bg-[#F6F4FA] text-[#77758E] hover:bg-[#EFEBFD] hover:text-[#7657E8] transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </search>
  );
}
