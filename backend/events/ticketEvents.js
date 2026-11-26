import EventEmitter from 'events';
import ActivityLog from '../models/ActivityLog.js';

export const TICKET_EVENTS = Object.freeze({
  TICKET_CREATED: 'TICKET_CREATED',
  TICKET_UPDATED: 'TICKET_UPDATED',
  STATUS_CHANGED: 'STATUS_CHANGED',
  COMMENT_ADDED: 'COMMENT_ADDED',
  TICKET_RESOLVED: 'TICKET_RESOLVED',
});

class TicketEventEmitter extends EventEmitter {}

const ticketEmitter = new TicketEventEmitter();

/**
 * Persists an activity log entry safely without throwing into caller/HTTP flow.
 * Logs structured diagnostics if persistence fails.
 */
const recordActivityLog = async ({ eventType, ticketId, performedBy, description }) => {
  try {
    await ActivityLog.create({
      eventType,
      ticketId,
      performedBy,
      description,
    });
  } catch (error) {
    console.error('[ActivityLog Error] Failed to persist activity log:', {
      eventType,
      ticketId: ticketId?.toString?.() || ticketId,
      performedBy: performedBy?.toString?.() || performedBy,
      error: error.message,
    });
  }
};

let listenersRegistered = false;

export const registerTicketEventListeners = () => {
  if (listenersRegistered) {
    return;
  }

  Object.values(TICKET_EVENTS).forEach((eventType) => {
    ticketEmitter.on(eventType, (payload) => {
      // Run async DB persistence without blocking the emitting request lifecycle
      void recordActivityLog({ eventType, ...payload });
    });
  });

  ticketEmitter.on('error', (error) => {
    console.error('[TicketEventEmitter Error]', error.message);
  });

  listenersRegistered = true;
};

registerTicketEventListeners();

/**
 * Emits a domain ticket event and returns a promise if caller wants to flush microtasks,
 * while guaranteeing activity log failures never reject or break ticket operations.
 */
export const emitTicketEvent = (eventType, { ticketId, performedBy, description }) => {
  if (!Object.values(TICKET_EVENTS).includes(eventType)) {
    console.error(`[TicketEventEmitter Warning] Unknown event type: ${eventType}`);
    return;
  }

  ticketEmitter.emit(eventType, {
    ticketId,
    performedBy,
    description,
  });
};

export default ticketEmitter;
