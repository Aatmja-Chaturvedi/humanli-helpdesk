import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createTicket,
  getMyTicketStats,
  getMyTickets,
  getTicketById,
  updateMyTicket,
  deleteMyTicket,
} from '../controllers/ticketController.js';
import {
  getTicketComments,
  addTicketComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from '../models/Ticket.js';

const router = Router();

router.use(protect);

const createTicketValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 150 })
    .withMessage('Title must be between 3 and 150 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(TICKET_CATEGORIES)
    .withMessage(`Category must be one of: ${TICKET_CATEGORIES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(TICKET_PRIORITIES)
    .withMessage(`Priority must be one of: ${TICKET_PRIORITIES.join(', ')}`),
];

const updateTicketValidation = [
  param('id').isMongoId().withMessage('Invalid ticket ID'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage('Title must be between 3 and 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('category')
    .optional()
    .isIn(TICKET_CATEGORIES)
    .withMessage(`Category must be one of: ${TICKET_CATEGORIES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(TICKET_PRIORITIES)
    .withMessage(`Priority must be one of: ${TICKET_PRIORITIES.join(', ')}`),
  body('status')
    .not()
    .exists()
    .withMessage('Ticket status can only be updated by an administrator'),
];

const ticketIdValidation = [
  param('id').isMongoId().withMessage('Invalid ticket ID'),
];

const commentParamsValidation = [
  param('ticketId').isMongoId().withMessage('Invalid ticket ID'),
];

const addCommentValidation = [
  param('ticketId').isMongoId().withMessage('Invalid ticket ID'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Comment message is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Comment must be between 1 and 2000 characters'),
];

router.get('/stats', getMyTicketStats);
router
  .route('/')
  .get(getMyTickets)
  .post(createTicketValidation, validateRequest, createTicket);

router
  .route('/:id')
  .get(ticketIdValidation, validateRequest, getTicketById)
  .put(updateTicketValidation, validateRequest, updateMyTicket)
  .delete(ticketIdValidation, validateRequest, deleteMyTicket);

router
  .route('/:ticketId/comments')
  .get(commentParamsValidation, validateRequest, getTicketComments)
  .post(addCommentValidation, validateRequest, addTicketComment);

export default router;
