import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  FolderOpen,
  Clock,
  CheckCircle2,
  Flame,
  ArrowRight,
  Activity,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import AdminAnalyticsCharts from '../components/AdminAnalyticsCharts';
import { StatCardsSkeleton, TableSkeleton } from '../components/Skeletons';
import { StatusBadge, PriorityBadge, EventBadge } from '../components/Badges';
import { formatRelativeTime } from '../utils/dateFormat';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
    highPriority: 0,
    urgent: 0,
  });
  const [analytics, setAnalytics] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, ticketsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/tickets', {
          params: { page: 1, limit: 8, sortBy: 'createdAt', order: 'desc' },
        }),
      ]);
      setStats(statsRes.data.data.stats);
      setAnalytics(statsRes.data.data.analytics || null);
      setRecentActivity(statsRes.data.data.recentActivity || []);
      setRecentTickets(ticketsRes.data.data.tickets || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load admin dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAdminOverview();
  }, [loadAdminOverview]);

  return (
    <div className="space-y-6">
      {/* Admin Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#17143A] via-[#211D52] to-[#312673] p-6 sm:p-8 text-white shadow-lg shadow-[#17143A]/15">
        <div
          className="pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full bg-[#7657E8]/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/3 h-36 w-36 rounded-full bg-[#20BFA9]/15 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#20BFA9] ring-1 ring-white/15">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Administrator Operations Center
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Aarav Malhotra'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#C8C3E6]">
              Monitor queue health, triage urgent escalations, and inspect live EventEmitter audit activity across all customer tickets.
            </p>
          </div>
          <Link
            to="/admin/tickets"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7657E8] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7657E8]/35 hover:bg-[#6242D6] transition-all shrink-0"
          >
            Manage All Tickets
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 5 Core Admin Metrics */}
      {loading ? (
        <StatCardsSkeleton count={5} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard title="Total Tickets" value={stats.total} icon={Ticket} accent="indigo" />
          <StatCard title="Open" value={stats.open} icon={FolderOpen} accent="violet" />
          <StatCard title="In Progress" value={stats.inProgress} icon={Clock} accent="coral" />
          <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle2} accent="mint" />
          <StatCard
            title="Urgent Tickets"
            value={stats.urgent}
            icon={Flame}
            accent="coral"
            subtitle={`${stats.highPriority} High + Urgent`}
          />
        </div>
      )}

      {/* Analytics & Visual Charts from Real Backend Data */}
      {!loading && <AdminAnalyticsCharts analytics={analytics} />}

      {/* Recent Tickets + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2 rounded-2xl border border-[#E9E5F1] bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E9E5F1] px-5 py-4">
            <div>
              <h2 id="admin-recent-tickets" className="font-display text-base font-bold text-[#25233D]">
                Latest Submitted Tickets
              </h2>
              <p className="text-xs text-[#77758E]">Newest requests across all users</p>
            </div>
            <Link
              to="/admin/tickets"
              className="inline-flex items-center gap-1 rounded-lg bg-[#EFEBFD] px-3 py-1.5 text-xs font-semibold text-[#7657E8] hover:bg-[#7657E8] hover:text-white transition-colors"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={5} />
          ) : recentTickets.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No tickets yet" description="Tickets submitted by users will appear here." />
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="admin-recent-tickets"
              className="table-wrapper"
            >
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F4FA] text-[11px] font-bold uppercase tracking-wider text-[#77758E] border-b border-[#E9E5F1]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">Ticket</th>
                    <th scope="col" className="px-5 py-3.5">Requester</th>
                    <th scope="col" className="px-5 py-3.5">Priority</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5F1]">
                  {recentTickets.map((ticket) => (
                    <tr key={ticket._id} className="hover:bg-[#F6F4FA]/70 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-[#25233D]">
                        <Link
                          to={`/admin/tickets/${ticket._id}`}
                          className="hover:text-[#7657E8] transition-colors line-clamp-1"
                        >
                          {ticket.title}
                        </Link>
                        <span className="text-xs font-medium text-[#77758E]">{ticket.category}</span>
                      </td>
                      <td className="px-5 py-3.5 text-[#25233D] font-medium whitespace-nowrap">
                        {ticket.createdBy?.name || 'Unknown'}
                      </td>
                      <td className="px-5 py-3.5">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/tickets/${ticket._id}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#E9E5F1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#25233D] hover:border-[#7657E8]/40 hover:bg-[#EFEBFD] hover:text-[#7657E8] transition-colors"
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
          )}
        </section>

        {/* Recent Activity Feed */}
        <section className="rounded-2xl border border-[#E9E5F1] bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E9E5F1] px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFEBFD] text-[#7657E8]">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-bold text-[#25233D]">
                Recent Activity
              </h2>
            </div>
            <Link
              to="/admin/activity-logs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7657E8] hover:text-[#6242D6]"
            >
              All logs
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[#E9E5F1] max-h-[460px] overflow-y-auto">
            {loading ? (
              <TableSkeleton rows={4} />
            ) : recentActivity.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#77758E]">
                No activity events recorded yet.
              </p>
            ) : (
              recentActivity.map((log) => (
                <div key={log._id} className="p-4 hover:bg-[#F6F4FA]/60 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <EventBadge eventType={log.eventType} />
                    <span className="text-[11px] font-medium text-[#77758E]">
                      {formatRelativeTime(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#25233D]">
                    {log.description}
                  </p>
                  {log.ticketId?._id && (
                    <Link
                      to={`/admin/tickets/${log.ticketId._id}`}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7657E8] hover:text-[#6242D6]"
                    >
                      Inspect ticket →
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
