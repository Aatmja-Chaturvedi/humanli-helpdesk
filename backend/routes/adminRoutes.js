import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getAdminStats,
  getAllTicketsAdmin,
  getAdminTicketById,
  updateTicketAdmin,
  getActivityLogs,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../models/Ticket.js';

const router = Router();

// All admin routes require authentication AND the 'admin' role
router.use(protect, authorize('admin'));

const adminTicketUpdateValidation = [
  param('id').isMongoId().withMessage('Invalid ticket ID'),
  body('status')
    .optional()
    .isIn(TICKET_STATUSES)
    .withMessage(`Status must be one of: ${TICKET_STATUSES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(TICKET_PRIORITIES)
    .withMessage(`Priority must be one of: ${TICKET_PRIORITIES.join(', ')}`),
  body('category')
    .optional()
    .isIn(TICKET_CATEGORIES)
    .withMessage(`Category must be one of: ${TICKET_CATEGORIES.join(', ')}`),
  body().custom((value) => {
    if (
      value.status === undefined &&
      value.priority === undefined &&
      value.category === undefined
    ) {
      throw new Error('At least one of status, priority, or category must be provided');
    }
    return true;
  }),
];

router.get('/stats', getAdminStats);
router.get('/tickets', getAllTicketsAdmin);
router
  .route('/tickets/:id')
  .get([param('id').isMongoId().withMessage('Invalid ticket ID')], validateRequest, getAdminTicketById)
  .patch(adminTicketUpdateValidation, validateRequest, updateTicketAdmin);
router.get('/activity-logs', getActivityLogs);

export default router;
