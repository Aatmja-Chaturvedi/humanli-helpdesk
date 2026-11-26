import crypto from 'crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Configure ephemeral runtime environment before importing app/routes
process.env.NODE_ENV = process.env.NODE_ENV || 'development';
process.env.PORT = process.env.PORT || '5001';
process.env.JWT_SECRET =
  process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

const { default: app } = await import('../app.js');
const { default: User } = await import('../models/User.js');
const { default: Ticket } = await import('../models/Ticket.js');
const { default: Comment } = await import('../models/Comment.js');
const { emitTicketEvent, TICKET_EVENTS } = await import('../events/ticketEvents.js');
const { DEMO_ADMIN, DEMO_USERS, DEMO_TICKETS } = await import('./demoDataset.js');

const startPreview = async () => {
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  console.log('Preview MongoDB (in-memory) connected');

  const adminPassword = process.env.PREVIEW_ADMIN_PASSWORD || 'AdminPassword123!';
  const userPassword = process.env.PREVIEW_USER_PASSWORD || 'UserPassword123!';

  const userMap = new Map();

  // Provision Admin (Aarav Malhotra)
  const admin = await User.create({
    name: DEMO_ADMIN.name,
    email: DEMO_ADMIN.email,
    password: adminPassword,
    role: 'admin',
  });
  userMap.set(admin.email, admin);

  // Provision all 10 Indian user accounts
  for (const demoUser of DEMO_USERS) {
    const created = await User.create({
      name: demoUser.name,
      email: demoUser.email,
      password: userPassword,
      role: 'user',
    });
    userMap.set(created.email, created);
  }

  // Provision realistic tickets, comments, and EventEmitter activity logs
  for (const item of DEMO_TICKETS) {
    const owner = userMap.get(item.ownerEmail);
    if (!owner) continue;

    const ticket = await Ticket.create({
      title: item.title,
      description: item.description,
      category: item.category,
      priority: item.priority,
      status: item.status,
      createdBy: owner._id,
    });

    emitTicketEvent(TICKET_EVENTS.TICKET_CREATED, {
      ticketId: ticket._id,
      performedBy: owner._id,
      description: `${owner.name} created ticket "${ticket.title}" (${ticket.priority} priority, ${ticket.category})`,
    });

    if (item.status === 'In Progress' || item.status === 'Closed') {
      emitTicketEvent(TICKET_EVENTS.STATUS_CHANGED, {
        ticketId: ticket._id,
        performedBy: admin._id,
        description: `${admin.name} changed status of "${ticket.title}" from "Open" to "${item.status}"`,
      });
    } else if (item.status === 'Resolved') {
      emitTicketEvent(TICKET_EVENTS.STATUS_CHANGED, {
        ticketId: ticket._id,
        performedBy: admin._id,
        description: `${admin.name} changed status of "${ticket.title}" from "In Progress" to "Resolved"`,
      });
      emitTicketEvent(TICKET_EVENTS.TICKET_RESOLVED, {
        ticketId: ticket._id,
        performedBy: admin._id,
        description: `${admin.name} resolved ticket "${ticket.title}"`,
      });
    }

    for (const c of item.comments) {
      const author = userMap.get(c.authorEmail) || owner;
      await Comment.create({
        ticketId: ticket._id,
        userId: author._id,
        message: c.message,
      });

      emitTicketEvent(TICKET_EVENTS.COMMENT_ADDED, {
        ticketId: ticket._id,
        performedBy: author._id,
        description: `${author.name} (${author.role}) commented on ticket "${ticket.title}"`,
      });
    }
  }

  const PORT = process.env.PORT;
  const server = app.listen(PORT, () => {
    console.log(`Preview Backend API listening on http://localhost:${PORT}`);
    console.log(`Seeded Admin: ${admin.name} (${admin.email})`);
    console.log(`Seeded ${DEMO_USERS.length} Indian demo users and ${DEMO_TICKETS.length} tickets`);
  });

  const shutdown = async () => {
    server.close();
    await mongoose.connection.close();
    await mongoServer.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startPreview().catch((err) => {
  console.error('Failed to start preview server:', err);
  process.exit(1);
});
