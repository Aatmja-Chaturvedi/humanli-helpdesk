import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Tag,
  Save,
  CheckCircle2,
  Activity,
  Clock,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import CommentSection from '../components/CommentSection';
import TicketLifecycleStepper from '../components/TicketLifecycleStepper';
import { TicketDetailsSkeleton } from '../components/Skeletons';
import { StatusBadge, PriorityBadge, EventBadge } from '../components/Badges';
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../constants/ticketOptions';
import { formatDateTime, formatRelativeTime } from '../utils/dateFormat';

export default function AdminTicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [status, setStatus] = useState('Open');
  const [priority, setPriority] = useState('Medium');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const loadTicketDetails = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/tickets/${id}`);
      const t = data.data.ticket;
      setTicket(t);
      setStatus(t.status);
      setPriority(t.priority);
      setComments(data.data.comments || []);
      setActivityLogs(data.data.activityLogs || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load ticket details.'));
      navigate('/admin/tickets', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadTicketDetails();
  }, [loadTicketDetails]);

  const handleAdminUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const { data } = await api.patch(`/admin/tickets/${id}`, {
        status,
        priority,
      });
      setTicket(data.data.ticket);
      toast.success('Ticket status & priority updated.');
      setTimeout(loadTicketDetails, 120);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update ticket.'));
    } finally {
      setUpdating(false);
    }
  };

  const handleResolveQuick = async () => {
    setUpdating(true);
    try {
      const { data } = await api.patch(`/admin/tickets/${id}`, {
        status: 'Resolved',
      });
      setTicket(data.data.ticket);
      setStatus('Resolved');
      toast.success('Ticket marked as Resolved!');
      setTimeout(loadTicketDetails, 120);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to resolve ticket.'));
    } finally {
      setUpdating(false);
    }
  };

  const handleAddComment = async (message) => {
    setCommentSubmitting(true);
    try {
      const { data } = await api.post(`/tickets/${id}/comments`, { message });
      setComments((prev) => [...prev, data.data.comment]);
      toast.success('Response posted.');
      setTimeout(loadTicketDetails, 120);
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to post response.'));
      return false;
    } finally {
      setCommentSubmitting(false);
    }
  };

  const getInitials = (name = '') =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'U';

  if (loading) {
    return <TicketDetailsSkeleton />;
  }

  if (!ticket) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/tickets"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5F1] bg-white px-3.5 py-2 text-xs font-semibold text-[#25233D] hover:border-[#7657E8]/40 hover:text-[#7657E8] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to All Tickets
        </Link>

        {ticket.status !== 'Resolved' && ticket.status !== 'Closed' && (
          <button
            type="button"
            disabled={updating}
            onClick={handleResolveQuick}
            className="inline-flex items-center gap-2 rounded-xl bg-[#20BFA9] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#20BFA9]/25 hover:bg-[#19A793] transition-all disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Mark as Resolved
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Ticket Details & Comments */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-3xl border border-[#E9E5F1] bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#17143A] px-2.5 py-1 text-[11px] font-bold tracking-wider text-white">
                #{ticket._id.slice(-6).toUpperCase()}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>

            <h1 className="mt-3 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#25233D]">
              {ticket.title}
            </h1>

            <TicketLifecycleStepper status={ticket.status} />

            {/* Requester & Metadata Grid */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/70 p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7657E8] text-xs font-bold text-white">
                  {getInitials(ticket.createdBy?.name)}
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                    Requester
                  </span>
                  <strong className="block truncate text-xs font-bold text-[#25233D]">
                    {ticket.createdBy?.name || 'Unknown'}
                  </strong>
                  <span className="block truncate text-[11px] text-[#77758E]">
                    {ticket.createdBy?.email}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                    <Tag className="h-3.5 w-3.5 text-[#7657E8]" aria-hidden="true" />
                    Category
                  </div>
                  <strong className="mt-1 block text-xs font-bold text-[#25233D]">
                    {ticket.category}
                  </strong>
                </div>

                <div className="rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                    <Calendar className="h-3.5 w-3.5 text-[#20BFA9]" aria-hidden="true" />
                    Submitted
                  </div>
                  <strong className="mt-1 block text-xs font-bold text-[#25233D]">
                    {formatDateTime(ticket.createdAt)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs text-[#77758E]">
              <Clock className="h-3.5 w-3.5 text-[#FF8B70]" aria-hidden="true" />
              Last updated: <strong className="text-[#25233D]">{formatDateTime(ticket.updatedAt)}</strong>
            </div>

            {/* Issue Description Card */}
            <div className="mt-5 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/50 p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#77758E]">
                Issue Description
              </h2>
              <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[#25233D]">
                {ticket.description}
              </p>
            </div>
          </section>

          <CommentSection
            comments={comments}
            onAddComment={handleAddComment}
            submitting={commentSubmitting}
          />
        </div>

        {/* Right: Admin Controls + Activity History Timeline */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#E9E5F1] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 border-b border-[#E9E5F1] pb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#17143A] text-white">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#25233D]">
                  Ticket Controls
                </h2>
                <p className="text-xs text-[#77758E]">
                  Updates trigger audit events
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminUpdate} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-status"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Status
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="admin-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 py-2.5 pl-4 pr-10 text-sm font-medium text-[#25233D] focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                  >
                    {TICKET_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-priority"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Priority
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="admin-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 py-2.5 pl-4 pr-10 text-sm font-medium text-[#25233D] focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                  >
                    {TICKET_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={updating}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7657E8] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#7657E8]/25 hover:bg-[#6242D6] transition-all disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {updating ? 'Updating...' : 'Save Changes'}
              </button>
            </form>
          </section>

          {/* Activity History Timeline */}
          <section className="rounded-2xl border border-[#E9E5F1] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 border-b border-[#E9E5F1] pb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFEBFD] text-[#7657E8]">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#25233D]">
                  Activity History
                </h2>
                <p className="text-xs text-[#77758E]">EventEmitter audit timeline</p>
              </div>
            </div>

            <div className="mt-5">
              {activityLogs.length === 0 ? (
                <p className="text-xs text-[#77758E]">No events logged yet.</p>
              ) : (
                <ol className="relative border-l-2 border-[#E9E5F1] ml-2.5 space-y-5">
                  {activityLogs.map((log) => {
                    const dotColor =
                      log.eventType === 'TICKET_RESOLVED'
                        ? 'bg-[#20BFA9]'
                        : log.eventType === 'STATUS_CHANGED'
                          ? 'bg-[#FF8B70]'
                          : 'bg-[#7657E8]';
                    return (
                      <li key={log._id} className="pl-5 relative">
                        <span
                          className={`absolute -left-[7px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${dotColor}`}
                          aria-hidden="true"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <EventBadge eventType={log.eventType} />
                          <span className="text-[11px] font-medium text-[#77758E]">
                            {formatRelativeTime(log.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#25233D]">
                          {log.description}
                        </p>
                        <p className="mt-1 text-[11px] text-[#77758E]">
                          {formatDateTime(log.createdAt)}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
