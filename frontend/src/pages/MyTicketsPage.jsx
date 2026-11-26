import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Eye, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import TicketFilters from '../components/TicketFilters';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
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

export default function MyTicketsPage() {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [ticketToDelete, setTicketToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTickets = useCallback(async () => {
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

      const { data } = await api.get('/tickets', { params });
      setTickets(data.data.tickets);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch tickets.'));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    const timer = setTimeout(fetchTickets, filters.search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchTickets, filters.search]);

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

  const handleConfirmDelete = async () => {
    if (!ticketToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/tickets/${ticketToDelete._id}`);
      toast.success('Ticket deleted successfully.');
      setTicketToDelete(null);
      fetchTickets();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete ticket.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 id="my-tickets-heading" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#25233D]">
            My Support Tickets
          </h1>
          <p className="mt-1 text-sm text-[#77758E]">
            View, search, and manage your tickets. Tickets in &ldquo;Open&rdquo; status can be edited or deleted.
          </p>
        </div>
        <Link
          to="/tickets/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7657E8] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#7657E8]/25 hover:bg-[#6242D6] transition-all shrink-0"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          New Ticket
        </Link>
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
              title="No tickets match your criteria"
              description="Try adjusting your search or filter selections, or raise a new support ticket."
              action={
                <Link
                  to="/tickets/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7657E8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6242D6]"
                >
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Create New Ticket
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="my-tickets-heading"
              className="table-wrapper"
            >
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F4FA] text-[11px] font-bold uppercase tracking-wider text-[#77758E] border-b border-[#E9E5F1]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">Title</th>
                    <th scope="col" className="px-5 py-3.5">Category</th>
                    <th scope="col" className="px-5 py-3.5">Priority</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5">Created</th>
                    <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5F1]">
                  {tickets.map((ticket) => {
                    const isEligible = ticket.status === 'Open';
                    return (
                      <tr
                        key={ticket._id}
                        className="hover:bg-[#F6F4FA]/70 transition-colors"
                      >
                        <td className="px-5 py-4 font-semibold text-[#25233D] max-w-xs">
                          <Link
                            to={`/tickets/${ticket._id}`}
                            className="hover:text-[#7657E8] transition-colors line-clamp-1"
                          >
                            {ticket.title}
                          </Link>
                          <span className="mt-0.5 block text-[11px] font-medium text-[#77758E]">
                            #{ticket._id.slice(-6).toUpperCase()}
                          </span>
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
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/tickets/${ticket._id}`}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#E9E5F1] bg-white px-3 py-1.5 text-xs font-semibold text-[#25233D] hover:border-[#7657E8]/40 hover:bg-[#EFEBFD] hover:text-[#7657E8] transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              View
                            </Link>
                            {isEligible && (
                              <button
                                type="button"
                                onClick={() => setTicketToDelete(ticket)}
                                aria-label={`Delete ticket ${ticket.title}`}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#FFD4C9] bg-[#FFF1ED] px-3 py-1.5 text-xs font-semibold text-[#C85337] hover:bg-[#FF8B70] hover:text-white transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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

      <ConfirmDialog
        open={Boolean(ticketToDelete)}
        title="Delete Support Ticket?"
        message={`Are you sure you want to permanently delete "${ticketToDelete?.title || ''}"? This action cannot be undone.`}
        confirmLabel="Delete Ticket"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTicketToDelete(null)}
      />
    </div>
  );
}
