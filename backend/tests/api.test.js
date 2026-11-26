import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_integration_suite_12345';
process.env.JWT_EXPIRES_IN = '1d';

import app from '../app.js';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import ActivityLog from '../models/ActivityLog.js';

let mongoServer;

const flushEventQueue = () => new Promise((resolve) => setTimeout(resolve, 60));

describe('Humanli Helpdesk Backend API - Complete Test Suite', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Ticket.deleteMany({}),
      Comment.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);
  });

  const registerAndLoginUser = async (name, email, password = 'Password123!') => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name, email, password });
    assert.equal(res.status, 201);
    return {
      token: res.body.data.token,
      user: res.body.data.user,
    };
  };

  const createAdminAndLogin = async () => {
    const admin = await User.create({
      name: 'Aarav Malhotra',
      email: 'admin@humanli.ai',
      password: 'AdminPassword123!',
      role: 'admin',
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@humanli.ai', password: 'AdminPassword123!' });

    assert.equal(res.status, 200);
    return {
      token: res.body.data.token,
      user: admin,
    };
  };

  it('1 & 3. User registration, login, invalid credentials, and blocking admin self-registration', async () => {
    // Attempt privilege escalation on public register
    const blocked = await request(app).post('/api/auth/register').send({
      name: 'Hacker',
      email: 'hacker@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    assert.equal(blocked.status, 403);

    // Valid registration
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Aditi Sharma',
      email: 'aditi@example.com',
      password: 'Password123!',
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.data.user.role, 'user');
    assert.ok(reg.body.data.token);

    // Login valid
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'aditi@example.com',
      password: 'Password123!',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.data.token);

    // Invalid credentials
    const badPass = await request(app).post('/api/auth/login').send({
      email: 'aditi@example.com',
      password: 'WrongPassword!',
    });
    assert.equal(badPass.status, 401);

    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123!',
    });
    assert.equal(unknownEmail.status, 401);
  });

  it('2 & 13. Admin login and unauthorized admin access prevention', async () => {
    const { token: userToken } = await registerAndLoginUser('Arjun Mehta', 'arjun@example.com');
    const { token: adminToken } = await createAdminAndLogin();

    // Unauthenticated
    const noAuth = await request(app).get('/api/admin/stats');
    assert.equal(noAuth.status, 401);

    // Regular user denied
    const userStats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(userStats.status, 403);

    const userLogs = await request(app)
      .get('/api/admin/activity-logs')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(userLogs.status, 403);

    // Admin allowed
    const adminStats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminStats.status, 200);
  });

  it('4, 5, 6, 7, 8. Ticket CRUD, personal listing, cross-user isolation, and eligibility checks', async () => {
    const aditi = await registerAndLoginUser('Aditi Sharma', 'aditi@example.com');
    const arjun = await registerAndLoginUser('Arjun Mehta', 'arjun@example.com');
    const admin = await createAdminAndLogin();

    // Create ticket
    const createRes = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({
        title: 'Cannot export PDF report',
        description: 'Clicking Export PDF returns a 500 error in production.',
        category: 'Technical Support',
        priority: 'High',
      });

    assert.equal(createRes.status, 201);
    const ticketId = createRes.body.data.ticket._id;
    assert.equal(createRes.body.data.ticket.status, 'Open');

    // View personal tickets & stats
    const listRes = await request(app)
      .get('/api/tickets?search=PDF&priority=High')
      .set('Authorization', `Bearer ${aditi.token}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.tickets.length, 1);

    const statsRes = await request(app)
      .get('/api/tickets/stats')
      .set('Authorization', `Bearer ${aditi.token}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.stats.total, 1);
    assert.equal(statsRes.body.data.stats.open, 1);

    // Arjun cannot view, update, delete, or comment on Aditi's ticket
    const arjunView = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${arjun.token}`);
    assert.equal(arjunView.status, 403);

    const arjunEdit = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${arjun.token}`)
      .send({ title: 'Hijacked' });
    assert.equal(arjunEdit.status, 403);

    const arjunDelete = await request(app)
      .delete(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${arjun.token}`);
    assert.equal(arjunDelete.status, 403);

    const arjunComment = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${arjun.token}`)
      .send({ message: 'Intruding comment' });
    assert.equal(arjunComment.status, 403);

    // Aditi can edit while status is Open
    const editRes = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({ title: 'Cannot export PDF report from billing page', priority: 'Urgent' });
    assert.equal(editRes.status, 200);
    assert.equal(editRes.body.data.ticket.priority, 'Urgent');

    // Admin moves ticket to In Progress -> Aditi can no longer edit or delete
    const adminMove = await request(app)
      .patch(`/api/admin/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'In Progress' });
    assert.equal(adminMove.status, 200);

    const blockedEdit = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({ title: 'Should fail now' });
    assert.equal(blockedEdit.status, 400);

    const blockedDelete = await request(app)
      .delete(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${aditi.token}`);
    assert.equal(blockedDelete.status, 400);

    // Create another Open ticket and delete it cleanly
    const secondTicket = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({
        title: 'Temporary test ticket',
        description: 'Created just to test deletion while Open.',
        category: 'Other',
      });
    const deleteRes = await request(app)
      .delete(`/api/tickets/${secondTicket.body.data.ticket._id}`)
      .set('Authorization', `Bearer ${aditi.token}`);
    assert.equal(deleteRes.status, 200);
  });

  it('9, 10, 11, 12. Admin management, comments, EventEmitter activity logs, and logging resilience', async () => {
    const aditi = await registerAndLoginUser('Aditi Sharma', 'aditi@example.com');
    const admin = await createAdminAndLogin();

    const t1 = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({
        title: 'SSO login redirect loop',
        description: 'Users are redirected back to login page after OAuth callback.',
        category: 'Account Issues',
        priority: 'Medium',
      });
    const ticketId = t1.body.data.ticket._id;

    // Aditi updates ticket -> TICKET_UPDATED
    await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({ priority: 'High' });

    // User & Admin add comments -> COMMENT_ADDED
    await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({ message: 'Happens on Chrome 130 and Safari.' });

    await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ message: 'Investigating callback URL configuration now.' });

    const commentsRes = await request(app)
      .get(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${aditi.token}`);
    assert.equal(commentsRes.status, 200);
    assert.equal(commentsRes.body.data.comments.length, 2);
    assert.equal(commentsRes.body.data.comments[0].userId.role, 'user');
    assert.equal(commentsRes.body.data.comments[1].userId.role, 'admin');

    // Admin updates priority and resolves ticket -> STATUS_CHANGED, TICKET_RESOLVED, TICKET_UPDATED
    const resolveRes = await request(app)
      .patch(`/api/admin/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'Resolved', priority: 'Urgent' });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.data.ticket.status, 'Resolved');
    assert.equal(resolveRes.body.data.ticket.priority, 'Urgent');

    await flushEventQueue();

    const logsRes = await request(app)
      .get('/api/admin/activity-logs')
      .set('Authorization', `Bearer ${admin.token}`);
    assert.equal(logsRes.status, 200);

    const eventTypes = logsRes.body.data.logs.map((l) => l.eventType);
    assert.ok(eventTypes.includes('TICKET_CREATED'));
    assert.ok(eventTypes.includes('TICKET_UPDATED'));
    assert.ok(eventTypes.includes('COMMENT_ADDED'));
    assert.ok(eventTypes.includes('STATUS_CHANGED'));
    assert.ok(eventTypes.includes('TICKET_RESOLVED'));

    // Also verify admin analytics payload
    const adminStatsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${admin.token}`);
    assert.equal(adminStatsRes.status, 200);
    assert.ok(adminStatsRes.body.data.analytics);
    assert.equal(adminStatsRes.body.data.stats.urgent, 1);

    // Resilience test: simulate ActivityLog.create failure and verify ticket creation still succeeds
    const originalCreate = ActivityLog.create.bind(ActivityLog);
    ActivityLog.create = async () => {
      throw new Error('Simulated ActivityLog DB failure');
    };

    try {
      const resilientRes = await request(app)
        .post('/api/tickets')
        .set('Authorization', `Bearer ${aditi.token}`)
        .send({
          title: 'Resilience check ticket',
          description: 'Must succeed even if ActivityLog write fails.',
          category: 'General Inquiry',
        });
      await flushEventQueue();
      assert.equal(resilientRes.status, 201);
    } finally {
      ActivityLog.create = originalCreate;
    }
  });

  it('14. Invalid API requests return clean 400 and 404 responses', async () => {
    const aditi = await registerAndLoginUser('Aditi Sharma', 'aditi@example.com');

    const badId = await request(app)
      .get('/api/tickets/not-a-valid-object-id')
      .set('Authorization', `Bearer ${aditi.token}`);
    assert.equal(badId.status, 400);

    const badPayload = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${aditi.token}`)
      .send({ title: 'x' });
    assert.equal(badPayload.status, 400);
    assert.ok(Array.isArray(badPayload.body.errors));

    const notFoundRoute = await request(app).get('/api/nonexistent-endpoint');
    assert.equal(notFoundRoute.status, 404);
  });
});
