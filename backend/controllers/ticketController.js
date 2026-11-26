import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { queryTickets } from '../utils/ticketQuery.js';
import { emitTicketEvent, TICKET_EVENTS } from '../events/ticketEvents.js';

/**
 * @desc    Create a new support ticket
 * @route   POST /api/tickets
 * @access  Private (User/Admin)
 */
export const createTicket = asyncHandler(async (req, res) => {
  const { title, description, category, priority } = req.body;

  const ticket = await Ticket.create({
    title: title.trim(),
    description: description.trim(),
    category,
    priority: priority || 'Medium',
    status: 'Open',
    createdBy: req.user._id,
  });

  await ticket.populate('createdBy', 'name email role');

  emitTicketEvent(TICKET_EVENTS.TICKET_CREATED, {
    ticketId: ticket._id,
    performedBy: req.user._id,
    description: `${req.user.name} created ticket "${ticket.title}" (${ticket.priority} priority, ${ticket.category})`,
  });

  res.status(201).json({
    success: true,
    message: 'Ticket created successfully',
    data: { ticket },
  });
});

/**
 * @desc    Get dashboard statistics for the authenticated user's tickets
 * @route   GET /api/tickets/stats
 * @access  Private
 */
export const getMyTicketStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [total, open, inProgress, resolved, closed] = await Promise.all([
    Ticket.countDocuments({ createdBy: userId }),
    Ticket.countDocuments({ createdBy: userId, status: 'Open' }),
    Ticket.countDocuments({ createdBy: userId, status: 'In Progress' }),
    Ticket.countDocuments({ createdBy: userId, status: 'Resolved' }),
    Ticket.countDocuments({ createdBy: userId, status: 'Closed' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        total,
        open,
        inProgress,
        resolved,
        closed,
      },
    },
  });
});

/**
 * @desc    Get tickets created by the logged-in user (supports search, filter, sort, pagination)
 * @route   GET /api/tickets
 * @access  Private
 */
export const getMyTickets = asyncHandler(async (req, res) => {
  const result = await queryTickets({
    query: req.query,
    baseFilter: { createdBy: req.user._id },
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * @desc    Get single ticket details (owner or admin only)
 * @route   GET /api/tickets/:id
 * @access  Private
 */
export const getTicketById = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id).populate(
    'createdBy',
    'name email role'
  );

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  const isOwner = ticket.createdBy._id.equals(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    return next(new AppError('You do not have permission to view this ticket', 403));
  }

  res.status(200).json({
    success: true,
    data: { ticket },
  });
});

/**
 * @desc    Update an eligible ticket owned by the logged-in user
 * @route   PUT /api/tickets/:id
 * @access  Private (Owner only, status must be Open)
 */
export const updateMyTicket = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  if (!ticket.createdBy.equals(req.user._id)) {
    return next(
      new AppError('You do not have permission to modify this ticket', 403)
    );
  }

  if (ticket.status !== 'Open') {
    return next(
      new AppError(
        `Only tickets with "Open" status can be edited (current status: "${ticket.status}")`,
        400
      )
    );
  }

  const changedFields = [];
  const { title, description, category, priority } = req.body;

  if (title !== undefined && title.trim() !== ticket.title) {
    ticket.title = title.trim();
    changedFields.push('title');
  }
  if (description !== undefined && description.trim() !== ticket.description) {
    ticket.description = description.trim();
    changedFields.push('description');
  }
  if (category !== undefined && category !== ticket.category) {
    ticket.category = category;
    changedFields.push('category');
  }
  if (priority !== undefined && priority !== ticket.priority) {
    ticket.priority = priority;
    changedFields.push('priority');
  }

  await ticket.save();
  await ticket.populate('createdBy', 'name email role');

  if (changedFields.length > 0) {
    emitTicketEvent(TICKET_EVENTS.TICKET_UPDATED, {
      ticketId: ticket._id,
      performedBy: req.user._id,
      description: `${req.user.name} updated ${changedFields.join(', ')} on ticket "${ticket.title}"`,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Ticket updated successfully',
    data: { ticket },
  });
});

/**
 * @desc    Delete an eligible ticket owned by the logged-in user
 * @route   DELETE /api/tickets/:id
 * @access  Private (Owner only, status must be Open)
 */
export const deleteMyTicket = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  if (!ticket.createdBy.equals(req.user._id)) {
    return next(
      new AppError('You do not have permission to delete this ticket', 403)
    );
  }

  if (ticket.status !== 'Open') {
    return next(
      new AppError(
        `Only tickets with "Open" status can be deleted (current status: "${ticket.status}")`,
        400
      )
    );
  }

  await Comment.deleteMany({ ticketId: ticket._id });
  await ticket.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Ticket deleted successfully',
  });
});
