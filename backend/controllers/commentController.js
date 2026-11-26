import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { emitTicketEvent, TICKET_EVENTS } from '../events/ticketEvents.js';

/**
 * Verifies the ticket exists and the current user is either the ticket owner or an admin.
 */
const authorizeTicketParticipation = async (ticketId, user) => {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  const isOwner = ticket.createdBy.equals(user._id);
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new AppError(
      'You do not have permission to access comments on this ticket',
      403
    );
  }

  return ticket;
};

/**
 * @desc    Get all comments for a ticket in chronological order
 * @route   GET /api/tickets/:ticketId/comments
 * @access  Private (Ticket owner or Admin)
 */
export const getTicketComments = asyncHandler(async (req, res) => {
  await authorizeTicketParticipation(req.params.ticketId, req.user);

  const comments = await Comment.find({ ticketId: req.params.ticketId })
    .populate('userId', 'name email role')
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    data: { comments },
  });
});

/**
 * @desc    Add a comment to a ticket
 * @route   POST /api/tickets/:ticketId/comments
 * @access  Private (Ticket owner or Admin)
 */
export const addTicketComment = asyncHandler(async (req, res) => {
  const ticket = await authorizeTicketParticipation(req.params.ticketId, req.user);

  const comment = await Comment.create({
    ticketId: ticket._id,
    userId: req.user._id,
    message: req.body.message.trim(),
  });

  await comment.populate('userId', 'name email role');

  emitTicketEvent(TICKET_EVENTS.COMMENT_ADDED, {
    ticketId: ticket._id,
    performedBy: req.user._id,
    description: `${req.user.name} (${req.user.role}) commented on ticket "${ticket.title}"`,
  });

  res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    data: { comment },
  });
});
