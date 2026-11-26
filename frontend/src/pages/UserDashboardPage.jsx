import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Clock,
  CheckCircle2,
  FolderOpen,
  PlusCircle,
  ArrowRight,
  Sparkles,
  Eye,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import TicketFilters from '../components/TicketFilters';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { StatCardsSkeleton, TableSkeleton } from '../components/Skeletons';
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
  limit: 8,
};

export default function UserDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  });
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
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

      const [statsRes, ticketsRes] = await Promise.all([
        api.get('/tickets/stats'),
        api.get('/tickets', { params }),
      ]);

      setStats(statsRes.data.data.stats);
      setTickets(ticketsRes.data.data.tickets);
      setPagination(ticketsRes.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
      setStatsLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    const timer = setTimeout(fetchDashboard, filters.search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchDashboard, filters.search]);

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

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#17143A] via-[#211D52] to-[#312673] p-6 sm:p-8 text-white shadow-lg shadow-[#17143A]/15">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#7657E8]/30 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#C8C3E6] ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5 text-[#20BFA9]" aria-hidden="true" />
              Personal Support Workspace
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-[#C8C3E6]">
              Track live ticket progress, review replies from our support team, or submit a new support request.
            </p>
          </div>
          <Link
            to="/tickets/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7657E8] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7657E8]/35 hover:bg-[#6242D6] transition-all shrink-0"
          >
            <PlusCircle className="h-4.5 w-4.5" aria-hidden="true" />
            Create New Ticket
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      {statsLoading ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tickets"
            value={stats.total}
            icon={Ticket}
            accent="indigo"
            subtitle="All submitted requests"
          />
          <StatCard
            title="Open Tickets"
            value={stats.open}
            icon={FolderOpen}
            accent="violet"
            subtitle="Awaiting triage or editable"
          />
          <StatCard
            title="In Progress"
            value={stats.inProgress}
            icon={Clock}
            accent="coral"
            subtitle="Being handled by team"
          />
          <StatCard
            title="Resolved"
            value={stats.resolved}
            icon={CheckCircle2}
            accent="mint"
            subtitle="Completed & confirmed"
          />
        </div>
      )}

      {/* Search & Filters */}
      <TicketFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {/* Ticket List */}
      <section className="rounded-2xl border border-[#E9E5F1] bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E9E5F1] px-5 py-4">
          <div>
            <h2 id="user-dashboard-tickets" className="font-display text-base font-bold text-[#25233D]">
              Recent Support Tickets
            </h2>
            <p className="text-xs text-[#77758E]">Your latest submissions and status updates</p>
          </div>
          <Link
            to="/tickets"
            className="inline-flex items-center gap-1 rounded-lg bg-[#EFEBFD] px-3 py-1.5 text-xs font-semibold text-[#7657E8] hover:bg-[#7657E8] hover:text-white transition-colors"
          >
            View all tickets
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : tickets.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No tickets found"
              description="You haven't submitted any tickets matching these filters yet."
              action={
                <Link
                  to="/tickets/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7657E8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#6242D6] transition-colors"
                >
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Create Ticket
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="user-dashboard-tickets"
              className="table-wrapper"
            >
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F4FA] text-[11px] font-bold uppercase tracking-wider text-[#77758E] border-b border-[#E9E5F1]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">Ticket</th>
                    <th scope="col" className="px-5 py-3.5">Category</th>
                    <th scope="col" className="px-5 py-3.5">Priority</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5">Updated</th>
                    <th scope="col" className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5F1]">
                  {tickets.map((ticket) => (
                    <tr
                      key={ticket._id}
                      className="hover:bg-[#F6F4FA]/70 transition-colors"
                    >
                      <td className="px-5 py-4 font-semibold text-[#25233D]">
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
                        {formatDateTime(ticket.updatedAt)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/tickets/${ticket._id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5F1] bg-white px-3 py-1.5 text-xs font-semibold text-[#25233D] hover:border-[#7657E8]/40 hover:bg-[#EFEBFD] hover:text-[#7657E8] transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Open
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
      </section>
    </div>
  );
}
