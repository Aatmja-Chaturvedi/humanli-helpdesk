import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import ActivityLog, { ACTIVITY_EVENT_TYPES } from '../models/ActivityLog.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { queryTickets } from '../utils/ticketQuery.js';
import { emitTicketEvent, TICKET_EVENTS } from '../events/ticketEvents.js';

/**
 * @desc    Get admin dashboard statistics and recent activity
 * @route   GET /api/admin/stats
 * @access  Private (Admin only)
 */
export const getAdminStats = asyncHandler(async (_req, res) => {
  const [
    total,
    open,
    inProgress,
    resolved,
    closed,
    highPriority,
    urgent,
    statusAgg,
    priorityAgg,
    categoryAgg,
    recentActivity,
  ] = await Promise.all([
    Ticket.countDocuments(),
    Ticket.countDocuments({ status: 'Open' }),
    Ticket.countDocuments({ status: 'In Progress' }),
    Ticket.countDocuments({ status: 'Resolved' }),
    Ticket.countDocuments({ status: 'Closed' }),
    Ticket.countDocuments({ priority: { $in: ['High', 'Urgent'] } }),
    Ticket.countDocuments({ priority: 'Urgent' }),
    Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Ticket.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Ticket.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ActivityLog.find()
      .populate('performedBy', 'name email role')
      .populate('ticketId', 'title status priority')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  const toCountMap = (rows) =>
    rows.reduce((acc, row) => {
      if (row._id) acc[row._id] = row.count;
      return acc;
    }, {});

  const statusMap = toCountMap(statusAgg);
  const priorityMap = toCountMap(priorityAgg);
  const resolutionRate =
    total > 0 ? Math.round(((resolved + closed) / total) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      stats: {
        total,
        open,
        inProgress,
        resolved,
        closed,
        highPriority,
        urgent,
      },
      analytics: {
        resolutionRate,
        byStatus: [
          { label: 'Open', count: statusMap.Open || 0 },
          { label: 'In Progress', count: statusMap['In Progress'] || 0 },
          { label: 'Resolved', count: statusMap.Resolved || 0 },
          { label: 'Closed', count: statusMap.Closed || 0 },
        ],
        byPriority: [
          { label: 'Low', count: priorityMap.Low || 0 },
          { label: 'Medium', count: priorityMap.Medium || 0 },
          { label: 'High', count: priorityMap.High || 0 },
          { label: 'Urgent', count: priorityMap.Urgent || 0 },
        ],
        byCategory: categoryAgg.map((item) => ({
          label: item._id,
          count: item.count,
        })),
      },
      recentActivity,
    },
  });
});

/**
 * @desc    Get all submitted tickets with search, filtering, sorting, and pagination
 * @route   GET /api/admin/tickets
 * @access  Private (Admin only)
 */
export const getAllTicketsAdmin = asyncHandler(async (req, res) => {
  const result = await queryTickets({
    query: req.query,
    baseFilter: {},
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * @desc    Get complete ticket details, comments, and activity logs for admin
 * @route   GET /api/admin/tickets/:id
 * @access  Private (Admin only)
 */
export const getAdminTicketById = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id).populate(
    'createdBy',
    'name email role'
  );

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  const [comments, activityLogs] = await Promise.all([
    Comment.find({ ticketId: ticket._id })
      .populate('userId', 'name email role')
      .sort({ createdAt: 1 }),
    ActivityLog.find({ ticketId: ticket._id })
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      ticket,
      comments,
      activityLogs,
    },
  });
});

/**
 * @desc    Update ticket status and/or priority as admin
 * @route   PATCH /api/admin/tickets/:id
 * @access  Private (Admin only)
 */
export const updateTicketAdmin = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(new AppError('Ticket not found', 404));
  }

  const { status, priority, category } = req.body;
  const previousStatus = ticket.status;
  const previousPriority = ticket.priority;
  const previousCategory = ticket.category;

  const updatedAttributes = [];

  if (status !== undefined && status !== previousStatus) {
    ticket.status = status;
    updatedAttributes.push(`status (${previousStatus} -> ${status})`);
  }

  if (priority !== undefined && priority !== previousPriority) {
    ticket.priority = priority;
    updatedAttributes.push(`priority (${previousPriority} -> ${priority})`);
  }

  if (category !== undefined && category !== previousCategory) {
    ticket.category = category;
    updatedAttributes.push(`category (${previousCategory} -> ${category})`);
  }

  await ticket.save();
  await ticket.populate('createdBy', 'name email role');

  if (status !== undefined && status !== previousStatus) {
    emitTicketEvent(TICKET_EVENTS.STATUS_CHANGED, {
      ticketId: ticket._id,
      performedBy: req.user._id,
      description: `${req.user.name} changed status of "${ticket.title}" from "${previousStatus}" to "${status}"`,
    });

    if (status === 'Resolved') {
      emitTicketEvent(TICKET_EVENTS.TICKET_RESOLVED, {
        ticketId: ticket._id,
        performedBy: req.user._id,
        description: `${req.user.name} resolved ticket "${ticket.title}"`,
      });
    }
  }

  const nonStatusChanged =
    (priority !== undefined && priority !== previousPriority) ||
    (category !== undefined && category !== previousCategory);

  if (nonStatusChanged) {
    const details = [];
    if (priority !== undefined && priority !== previousPriority) {
      details.push(`priority from "${previousPriority}" to "${priority}"`);
    }
    if (category !== undefined && category !== previousCategory) {
      details.push(`category from "${previousCategory}" to "${category}"`);
    }

    emitTicketEvent(TICKET_EVENTS.TICKET_UPDATED, {
      ticketId: ticket._id,
      performedBy: req.user._id,
      description: `${req.user.name} updated ${details.join(' and ')} on ticket "${ticket.title}"`,
    });
  }

  res.status(200).json({
    success: true,
    message:
      updatedAttributes.length > 0
        ? 'Ticket updated successfully'
        : 'No changes detected',
    data: { ticket },
  });
});

/**
 * @desc    Get paginated system-wide activity logs
 * @route   GET /api/admin/activity-logs
 * @access  Private (Admin only)
 */
export const getActivityLogs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.eventType && ACTIVITY_EVENT_TYPES.includes(req.query.eventType)) {
    filter.eventType = req.query.eventType;
  }
  if (req.query.ticketId) {
    filter.ticketId = req.query.ticketId;
  }

  const [total, logs] = await Promise.all([
    ActivityLog.countDocuments(filter),
    ActivityLog.find(filter)
      .populate('performedBy', 'name email role')
      .populate('ticketId', 'title status priority')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
  ]);

  res.status(200).json({
    success: true,
    data: {
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});
