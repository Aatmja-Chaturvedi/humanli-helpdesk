import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Activity, RotateCcw, ChevronDown } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ACTIVITY_EVENT_TYPES } from '../constants/ticketOptions';
import { EventBadge } from '../components/Badges';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { TableSkeleton } from '../components/Skeletons';
import { formatDateTime } from '../utils/dateFormat';

export default function ActivityLogsPage() {
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [eventType, setEventType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (eventType) params.eventType = eventType;

      const { data } = await api.get('/admin/activity-logs', { params });
      setLogs(data.data.logs);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load activity logs.'));
    } finally {
      setLoading(false);
    }
  }, [page, eventType, toast]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 id="activity-logs-heading" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#25233D]">
            System Activity Logs
          </h1>
          <p className="mt-1 text-sm text-[#77758E]">
            Real-time event audit trail captured via Node.js EventEmitter listeners.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <label htmlFor="event-type-filter" className="sr-only">
              Filter by event type
            </label>
            <select
              id="event-type-filter"
              value={eventType}
              onChange={(e) => {
                setEventType(e.target.value);
                setPage(1);
              }}
              className="appearance-none rounded-xl border border-[#E9E5F1] bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-[#25233D] shadow-xs focus:border-[#7657E8] focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
            >
              <option value="">All Event Types</option>
              {ACTIVITY_EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77758E]"
              aria-hidden="true"
            />
          </div>

          {eventType && (
            <button
              type="button"
              onClick={() => {
                setEventType('');
                setPage(1);
              }}
              aria-label="Reset event filter"
              className="rounded-xl border border-[#E9E5F1] bg-white p-2.5 text-[#77758E] hover:bg-[#EFEBFD] hover:text-[#7657E8] transition-colors"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E9E5F1] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} />
        ) : logs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Activity}
              title="No activity logs found"
              description="Events will appear here automatically as users and administrators interact with tickets."
            />
          </div>
        ) : (
          <>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="activity-logs-heading"
              className="table-wrapper"
            >
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F4FA] text-[11px] font-bold uppercase tracking-wider text-[#77758E] border-b border-[#E9E5F1]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">Event</th>
                    <th scope="col" className="px-5 py-3.5">Description</th>
                    <th scope="col" className="px-5 py-3.5">Performed By</th>
                    <th scope="col" className="px-5 py-3.5">Ticket</th>
                    <th scope="col" className="px-5 py-3.5">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5F1]">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-[#F6F4FA]/70 transition-colors">
                      <td className="px-5 py-4">
                        <EventBadge eventType={log.eventType} />
                      </td>
                      <td className="px-5 py-4 text-[#25233D] max-w-md">
                        {log.description}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="font-semibold text-[#25233D]">
                          {log.performedBy?.name || 'System'}
                        </span>
                        <span
                          className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            log.performedBy?.role === 'admin'
                              ? 'bg-[#17143A] text-white'
                              : 'bg-[#F6F4FA] text-[#77758E] ring-1 ring-[#E9E5F1]'
                          }`}
                        >
                          {log.performedBy?.role || 'user'}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {log.ticketId?._id ? (
                          <Link
                            to={`/admin/tickets/${log.ticketId._id}`}
                            className="text-xs font-semibold text-[#7657E8] hover:text-[#6242D6]"
                          >
                            {log.ticketId.title}
                          </Link>
                        ) : (
                          <span className="text-xs text-[#77758E] italic">
                            Deleted ticket
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#77758E] whitespace-nowrap">
                        {formatDateTime(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
