import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Send, ChevronDown } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from '../constants/ticketOptions';

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '',
    category: 'Technical Support',
    priority: 'Medium',
    description: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/tickets', {
        title: form.title.trim(),
        category: form.category,
        priority: form.priority,
        description: form.description.trim(),
      });
      toast.success('Support ticket created successfully!');
      navigate(`/tickets/${data.data.ticket._id}`);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to create ticket.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#77758E] hover:text-[#7657E8] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to My Tickets
        </Link>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#25233D]">
          Create Support Ticket
        </h1>
        <p className="mt-1 text-sm text-[#77758E]">
          Describe your issue clearly so our team can prioritize and resolve it quickly.
        </p>
      </div>

      <div className="rounded-3xl border border-[#E9E5F1] bg-white p-6 sm:p-8 shadow-xs">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-[#FFD4C9] bg-[#FFF1ED] px-4 py-3 text-sm font-medium text-[#C85337]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="ticket-title"
              className="block text-sm font-semibold text-[#25233D]"
            >
              Ticket Title <span aria-hidden="true" className="text-[#FF8B70]">*</span>
            </label>
            <span id="title-hint" className="mt-0.5 block text-xs text-[#77758E]">
              3 to 150 characters summarizing the issue
            </span>
            <input
              id="ticket-title"
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={150}
              aria-describedby="title-hint"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Unable to download monthly GST invoice PDF"
              className="mt-1.5 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-2.5 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticket-category"
                className="block text-sm font-semibold text-[#25233D]"
              >
                Category <span aria-hidden="true" className="text-[#FF8B70]">*</span>
              </label>
              <div className="relative mt-1.5">
                <select
                  id="ticket-category"
                  name="category"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value }))
                  }
                  className="w-full appearance-none rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 py-2.5 pl-4 pr-10 text-sm font-medium text-[#25233D] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                >
                  {TICKET_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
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
                htmlFor="ticket-priority"
                className="block text-sm font-semibold text-[#25233D]"
              >
                Priority <span aria-hidden="true" className="text-[#FF8B70]">*</span>
              </label>
              <div className="relative mt-1.5">
                <select
                  id="ticket-priority"
                  name="priority"
                  required
                  value={form.priority}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, priority: e.target.value }))
                  }
                  className="w-full appearance-none rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 py-2.5 pl-4 pr-10 text-sm font-medium text-[#25233D] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                >
                  {TICKET_PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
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
              htmlFor="ticket-description"
              className="block text-sm font-semibold text-[#25233D]"
            >
              Description <span aria-hidden="true" className="text-[#FF8B70]">*</span>
            </label>
            <span id="desc-hint" className="mt-0.5 block text-xs text-[#77758E]">
              Minimum 10 characters. Include reproduction steps or relevant account details.
            </span>
            <textarea
              id="ticket-description"
              name="description"
              rows={6}
              required
              minLength={10}
              maxLength={5000}
              aria-describedby="desc-hint"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Explain what happened, what you expected, and any error details..."
              className="mt-1.5 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-3 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E9E5F1] pt-5">
            <Link
              to="/tickets"
              className="rounded-xl border border-[#E9E5F1] bg-white px-4 py-2.5 text-sm font-semibold text-[#25233D] hover:bg-[#F6F4FA] transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7657E8] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#7657E8]/25 hover:bg-[#6242D6] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8] disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
