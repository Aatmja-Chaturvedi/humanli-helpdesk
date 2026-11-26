import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  Tag,
  Save,
  X,
  Lock,
  Clock,
  ChevronDown,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import CommentSection from '../components/CommentSection';
import TicketLifecycleStepper from '../components/TicketLifecycleStepper';
import { TicketDetailsSkeleton } from '../components/Skeletons';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from '../constants/ticketOptions';
import { formatDateTime } from '../utils/dateFormat';

export default function TicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    priority: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchTicketData = useCallback(async () => {
    setLoading(true);
    try {
      const [ticketRes, commentsRes] = await Promise.all([
        api.get(`/tickets/${id}`),
        api.get(`/tickets/${id}/comments`),
      ]);
      const fetched = ticketRes.data.data.ticket;
      setTicket(fetched);
      setEditForm({
        title: fetched.title,
        category: fetched.category,
        priority: fetched.priority,
        description: fetched.description,
      });
      setComments(commentsRes.data.data.comments);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load ticket details.'));
      navigate('/tickets', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    fetchTicketData();
  }, [fetchTicketData]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/tickets/${id}`, {
        title: editForm.title.trim(),
        category: editForm.category,
        priority: editForm.priority,
        description: editForm.description.trim(),
      });
      setTicket(data.data.ticket);
      setEditing(false);
      toast.success('Ticket updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update ticket.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTicket = async () => {
    setDeleting(true);
    try {
      await api.delete(`/tickets/${id}`);
      toast.success('Ticket deleted successfully.');
      navigate('/tickets', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete ticket.'));
      setDeleting(false);
    }
  };

  const handleAddComment = async (message) => {
    setCommentSubmitting(true);
    try {
      const { data } = await api.post(`/tickets/${id}/comments`, { message });
      setComments((prev) => [...prev, data.data.comment]);
      toast.success('Reply posted.');
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to post reply.'));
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
    return (
      <div className="mx-auto max-w-4xl">
        <TicketDetailsSkeleton />
      </div>
    );
  }

  if (!ticket) return null;

  const isEligible = ticket.status === 'Open';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5F1] bg-white px-3.5 py-2 text-xs font-semibold text-[#25233D] hover:border-[#7657E8]/40 hover:text-[#7657E8] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Tickets
        </Link>

        {isEligible && !editing && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5F1] bg-white px-4 py-2 text-xs font-semibold text-[#25233D] hover:border-[#7657E8]/40 hover:bg-[#EFEBFD] hover:text-[#7657E8] transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Ticket
            </button>
            <button
              type="button"
              onClick={() => setDeleteDialogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD4C9] bg-[#FFF1ED] px-4 py-2 text-xs font-semibold text-[#C85337] hover:bg-[#FF8B70] hover:text-white transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Main Ticket Card */}
      <section className="rounded-3xl border border-[#E9E5F1] bg-white p-6 sm:p-8 shadow-xs">
        {editing ? (
          <form onSubmit={handleSaveEdit} className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#E9E5F1] pb-4">
              <h1 className="font-display text-lg font-bold text-[#25233D]">
                Edit Support Ticket
              </h1>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg p-1.5 text-[#77758E] hover:bg-[#F6F4FA] hover:text-[#25233D]"
                aria-label="Cancel editing"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label
                htmlFor="edit-title"
                className="block text-sm font-semibold text-[#25233D]"
              >
                Title
              </label>
              <input
                id="edit-title"
                type="text"
                required
                minLength={3}
                maxLength={150}
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, title: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-2.5 text-sm text-[#25233D] focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-category"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Category
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="edit-category"
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="w-full appearance-none rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 py-2.5 pl-4 pr-10 text-sm font-medium text-[#25233D] focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                  >
                    {TICKET_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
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
                  htmlFor="edit-priority"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Priority
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="edit-priority"
                    value={editForm.priority}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, priority: e.target.value }))
                    }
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
            </div>

            <div>
              <label
                htmlFor="edit-description"
                className="block text-sm font-semibold text-[#25233D]"
              >
                Description
              </label>
              <textarea
                id="edit-description"
                rows={5}
                required
                minLength={10}
                maxLength={5000}
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, description: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-3 text-sm text-[#25233D] focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
              />
            </div>

            <div className="flex justify-end gap-2.5 border-t border-[#E9E5F1] pt-4">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-[#E9E5F1] bg-white px-4 py-2 text-sm font-semibold text-[#25233D] hover:bg-[#F6F4FA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7657E8] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#6242D6] disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E9E5F1] pb-5">
              <div>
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
              </div>

              {!isEligible && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5F1] bg-[#F6F4FA] px-3 py-1.5 text-xs font-semibold text-[#77758E]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Locked ({ticket.status})
                </span>
              )}
            </div>

            <TicketLifecycleStepper status={ticket.status} />

            {/* Metadata Cards */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="flex items-center gap-3 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/70 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7657E8] text-xs font-bold text-white">
                  {getInitials(ticket.createdBy?.name)}
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                    Requester
                  </span>
                  <strong className="block truncate text-xs font-bold text-[#25233D]">
                    {ticket.createdBy?.name || 'You'}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/70 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFEBFD] text-[#7657E8]">
                  <Tag className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                    Category
                  </span>
                  <strong className="block truncate text-xs font-bold text-[#25233D]">
                    {ticket.category}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/70 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F9F6] text-[#20BFA9]">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                    Submitted
                  </span>
                  <strong className="block truncate text-xs font-bold text-[#25233D]">
                    {formatDateTime(ticket.createdAt)}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/70 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF1ED] text-[#FF8B70]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#77758E]">
                    Last Updated
                  </span>
                  <strong className="block truncate text-xs font-bold text-[#25233D]">
                    {formatDateTime(ticket.updatedAt)}
                  </strong>
                </div>
              </div>
            </div>

            {/* Issue Description Card */}
            <div className="mt-6 rounded-2xl border border-[#E9E5F1] bg-[#F6F4FA]/50 p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#77758E]">
                Issue Description
              </h2>
              <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[#25233D]">
                {ticket.description}
              </p>
            </div>
          </>
        )}
      </section>

      <CommentSection
        comments={comments}
        onAddComment={handleAddComment}
        submitting={commentSubmitting}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Support Ticket?"
        message={`Are you sure you want to permanently delete "${ticket.title}"? All comments on this ticket will also be removed.`}
        confirmLabel="Delete Ticket"
        loading={deleting}
        onConfirm={handleDeleteTicket}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
