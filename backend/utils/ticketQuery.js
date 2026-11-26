import Ticket, {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../models/Ticket.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const PRIORITY_WEIGHT = {
  Low: 1,
  Medium: 2,
  High: 3,
  Urgent: 4,
};

/**
 * Builds a MongoDB match filter from query parameters and optional base constraints.
 */
export const buildTicketFilter = (query = {}, baseFilter = {}) => {
  const filter = { ...baseFilter };

  if (query.status && TICKET_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  if (query.priority && TICKET_PRIORITIES.includes(query.priority)) {
    filter.priority = query.priority;
  }

  if (query.category && TICKET_CATEGORIES.includes(query.category)) {
    filter.category = query.category;
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  return filter;
};

/**
 * Executes a paginated, sorted, and filtered ticket query shared by User and Admin endpoints.
 */
export const queryTickets = async ({ query = {}, baseFilter = {} }) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const allowedSortFields = ['createdAt', 'updatedAt', 'priority', 'status', 'title'];
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;

  const filter = buildTicketFilter(query, baseFilter);

  const total = await Ticket.countDocuments(filter);

  let tickets;
  if (sortBy === 'priority') {
    const pipeline = [
      { $match: filter },
      {
        $addFields: {
          priorityRank: {
            $switch: {
              branches: Object.entries(PRIORITY_WEIGHT).map(([label, weight]) => ({
                case: { $eq: ['$priority', label] },
                then: weight,
              })),
              default: 0,
            },
          },
        },
      },
      { $sort: { priorityRank: sortOrder, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      { $project: { priorityRank: 0 } },
    ];

    const rawTickets = await Ticket.aggregate(pipeline);
    tickets = await Ticket.populate(rawTickets, {
      path: 'createdBy',
      select: 'name email role',
    });
  } else {
    tickets = await Ticket.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ [sortBy]: sortOrder, _id: -1 })
      .skip(skip)
      .limit(limit);
  }

  return {
    tickets,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};
