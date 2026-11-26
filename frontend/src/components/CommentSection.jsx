import { useState } from 'react';
import { MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { formatDateTime } from '../utils/dateFormat';

export default function CommentSection({ comments = [], onAddComment, submitting = false }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setError('Please enter a comment before posting.');
      return;
    }
    setError('');
    const ok = await onAddComment(trimmed);
    if (ok) {
      setMessage('');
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
    <section className="rounded-2xl border border-[#E9E5F1] bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-[#E9E5F1] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFEBFD] text-[#7657E8]">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#25233D]">
              Conversation ({comments.length})
            </h2>
            <p className="text-xs text-[#77758E]">Chronological support thread</p>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {comments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E9E5F1] bg-[#F6F4FA]/70 p-6 text-center text-sm text-[#77758E]">
            No replies yet. Add a comment below to share context or ask a question.
          </div>
        ) : (
          comments.map((comment) => {
            const author = comment.userId || {};
            const isAdminAuthor = author.role === 'admin';
            return (
              <article
                key={comment._id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isAdminAuthor
                    ? 'border-[#D9CFF8] bg-[#EFEBFD]/45'
                    : 'border-[#E9E5F1] bg-[#F6F4FA]/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold ${
                        isAdminAuthor
                          ? 'bg-[#17143A] text-white'
                          : 'bg-[#7657E8]/15 text-[#7657E8]'
                      }`}
                    >
                      {isAdminAuthor ? (
                        <ShieldCheck className="h-4 w-4 text-[#20BFA9]" aria-hidden="true" />
                      ) : (
                        getInitials(author.name)
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#25233D]">
                          {author.name || 'Unknown User'}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${
                            isAdminAuthor
                              ? 'bg-[#17143A] text-white'
                              : 'bg-white text-[#77758E] ring-1 ring-[#E9E5F1]'
                          }`}
                        >
                          {isAdminAuthor ? 'Administrator' : 'Requester'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <time
                    dateTime={comment.createdAt}
                    className="text-xs font-medium text-[#77758E]"
                  >
                    {formatDateTime(comment.createdAt)}
                  </time>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#25233D] pl-10.5">
                  {comment.message}
                </p>
              </article>
            );
          })
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 border-t border-[#E9E5F1] pt-5">
        <label
          htmlFor="comment-message"
          className="block text-sm font-semibold text-[#25233D]"
        >
          Write a reply
        </label>
        <textarea
          id="comment-message"
          name="message"
          rows={3}
          maxLength={2000}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error) setError('');
          }}
          placeholder="Add an update, troubleshooting step, or response..."
          className="mt-2 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-3 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
        />
        {error && (
          <p className="mt-1.5 text-xs font-semibold text-[#FF8B70]" role="alert">
            {error}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-[#77758E] tabular-nums">{message.length}/2000 characters</span>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7657E8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#7657E8]/25 hover:bg-[#6242D6] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8] disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Posting...' : 'Post Reply'}
          </button>
        </div>
      </form>
    </section>
  );
}
