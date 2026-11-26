import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import TicketFilters from '../components/TicketFilters';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { TableSkeleton } from '../components/Skeletons';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import { formatDateTime } from '../utils/dateFormat';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  category: '',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  limit: 10,
};

export default function AllTicketsPage() {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);

  const fetchAllTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
        sortBy: filters.sortBy,
        order: filters.order,
      };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.category) params.category = filters.category;

      const { data } = await api.get('/admin/tickets', { params });
      setTickets(data.data.tickets);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load all tickets.'));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    const timer = setTimeout(fetchAllTickets, filters.search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchAllTickets, filters.search]);

  const handleFilterChange = (key, value) => {
    if (key === 'sort') {
      setFilters((prev) => ({
        ...prev,
        sortBy: value.sortBy,
        order: value.order,
        page: 1,
      }));
    } else {
      setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    }
  };

  const getInitials = (name = '') =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'U';

  return (
    <div className="space-y-6">
      <div>
        <h1 id="all-tickets-heading" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#25233D]">
          All Submitted Tickets
        </h1>
        <p className="mt-1 text-sm text-[#77758E]">
          Search, filter, sort, and resolve support tickets submitted across all users.
        </p>
      </div>

      <TicketFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      <div className="rounded-2xl border border-[#E9E5F1] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : tickets.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No tickets match your filters"
              description="Try clearing or adjusting your search criteria."
            />
          </div>
        ) : (
          <>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="all-tickets-heading"
              className="table-wrapper"
            >
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F4FA] text-[11px] font-bold uppercase tracking-wider text-[#77758E] border-b border-[#E9E5F1]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">Ticket</th>
                    <th scope="col" className="px-5 py-3.5">Requester</th>
                    <th scope="col" className="px-5 py-3.5">Category</th>
                    <th scope="col" className="px-5 py-3.5">Priority</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5">Created</th>
                    <th scope="col" className="px-5 py-3.5 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5F1]">
                  {tickets.map((ticket) => (
                    <tr
                      key={ticket._id}
                      className="hover:bg-[#F6F4FA]/70 transition-colors"
                    >
                      <td className="px-5 py-4 font-semibold text-[#25233D] max-w-xs">
                        <Link
                          to={`/admin/tickets/${ticket._id}`}
                          className="hover:text-[#7657E8] transition-colors line-clamp-1"
                        >
                          {ticket.title}
                        </Link>
                        <span className="mt-0.5 block text-[11px] font-medium text-[#77758E]">
                          #{ticket._id.slice(-6).toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFEBFD] text-xs font-bold text-[#7657E8]">
                            {getInitials(ticket.createdBy?.name)}
                          </div>
                          <div>
                            <div className="font-semibold text-[#25233D]">
                              {ticket.createdBy?.name || 'Unknown'}
                            </div>
                            <div className="text-xs text-[#77758E]">
                              {ticket.createdBy?.email || ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#77758E] font-medium whitespace-nowrap">
                        {ticket.category}
                      </td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="px-5 py-4 text-xs text-[#77758E] whitespace-nowrap">
                        {formatDateTime(ticket.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/tickets/${ticket._id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#17143A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#7657E8] transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              pagination={pagination}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            />
          </>
        )}
      </div>
    </div>
  );
}
