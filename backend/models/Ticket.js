import mongoose from 'mongoose';

export const TICKET_CATEGORIES = Object.freeze([
  'Technical Support',
  'Billing',
  'Account Issues',
  'General Inquiry',
  'Other',
]);

export const TICKET_PRIORITIES = Object.freeze(['Low', 'Medium', 'High', 'Urgent']);

export const TICKET_STATUSES = Object.freeze([
  'Open',
  'In Progress',
  'Resolved',
  'Closed',
]);

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Ticket title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Ticket description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: TICKET_CATEGORIES,
        message: 'Invalid ticket category',
      },
    },
    priority: {
      type: String,
      enum: {
        values: TICKET_PRIORITIES,
        message: 'Invalid ticket priority',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: TICKET_STATUSES,
        message: 'Invalid ticket status',
      },
      default: 'Open',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Ticket creator is required'],
    },
  },
  {
    timestamps: true,
  }
);

ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ status: 1, priority: 1, category: 1 });
ticketSchema.index({ title: 'text', description: 'text' });

const Ticket = mongoose.model('Ticket', ticketSchema);

export default Ticket;
