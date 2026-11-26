import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import ActivityLog from '../models/ActivityLog.js';
import { DEMO_ADMIN, DEMO_USERS, DEMO_TICKETS } from './demoDataset.js';

dotenv.config();

/**
 * Seeds Indian demo users, sample tickets, comments, and activity logs into MongoDB
 * without deleting or overwriting existing user data.
 * Usage: npm run seed:demo
 */
const seedDemoData = async () => {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const demoPassword = process.env.SEED_DEMO_PASSWORD;

  if (!adminPassword || !demoPassword) {
    console.error(
      'Missing SEED_ADMIN_PASSWORD or SEED_DEMO_PASSWORD in environment variables.'
    );
    process.exit(1);
  }

  try {
    await connectDB();

    const userMap = new Map();

    // Ensure Admin (Aarav Malhotra) exists without touching unrelated accounts
    let admin = await User.findOne({ email: DEMO_ADMIN.email });
    if (!admin) {
      admin = await User.create({
        name: process.env.SEED_ADMIN_NAME?.trim() || DEMO_ADMIN.name,
        email: DEMO_ADMIN.email,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Created admin: ${admin.name} (${admin.email})`);
    } else {
      console.log(`Admin already exists: ${admin.name} (${admin.email})`);
    }
    userMap.set(admin.email, admin);

    // Ensure all 10 Indian sample users exist
    for (const demoUser of DEMO_USERS) {
      let existing = await User.findOne({ email: demoUser.email });
      if (!existing) {
        existing = await User.create({
          name: demoUser.name,
          email: demoUser.email,
          password: demoPassword,
          role: 'user',
        });
        console.log(`Created user: ${existing.name} (${existing.email})`);
      }
      userMap.set(existing.email, existing);
    }

    // Only seed sample tickets if none of these demo tickets exist yet
    for (const item of DEMO_TICKETS) {
      const owner = userMap.get(item.ownerEmail);
      if (!owner) continue;

      const existingTicket = await Ticket.findOne({
        title: item.title,
        createdBy: owner._id,
      });
      if (existingTicket) continue;

      const ticket = await Ticket.create({
        title: item.title,
        description: item.description,
        category: item.category,
        priority: item.priority,
        status: item.status,
        createdBy: owner._id,
      });

      await ActivityLog.create({
        eventType: 'TICKET_CREATED',
        ticketId: ticket._id,
        performedBy: owner._id,
        description: `${owner.name} created ticket "${ticket.title}" (${ticket.priority} priority, ${ticket.category})`,
      });

      if (item.status === 'In Progress' || item.status === 'Closed') {
        await ActivityLog.create({
          eventType: 'STATUS_CHANGED',
          ticketId: ticket._id,
          performedBy: admin._id,
          description: `${admin.name} changed status of "${ticket.title}" from "Open" to "${item.status}"`,
        });
      } else if (item.status === 'Resolved') {
        await ActivityLog.create({
          eventType: 'STATUS_CHANGED',
          ticketId: ticket._id,
          performedBy: admin._id,
          description: `${admin.name} changed status of "${ticket.title}" from "In Progress" to "Resolved"`,
        });
        await ActivityLog.create({
          eventType: 'TICKET_RESOLVED',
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
        await ActivityLog.create({
          eventType: 'COMMENT_ADDED',
          ticketId: ticket._id,
          performedBy: author._id,
          description: `${author.name} (${author.role}) commented on ticket "${ticket.title}"`,
        });
      }
    }

    console.log('Indian demo dataset verified and seeded into MongoDB.');
  } catch (error) {
    console.error('Failed to seed demo data:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDemoData();
