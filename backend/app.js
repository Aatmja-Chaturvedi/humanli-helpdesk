import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import './events/ticketEvents.js';
import authRoutes from './routes/authRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import AppError from './utils/AppError.js';

const app = express();

// Trust first proxy when deployed behind Render / reverse proxies for accurate rate-limiting IP
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// Configure CORS allowlist from environment (supports exact origins and '*' wildcards)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const isOriginAllowed = (origin) => {
  const normalized = origin.replace(/\/+$/, '');
  return allowedOrigins.some((pattern) => {
    if (!pattern.includes('*')) {
      return pattern === normalized;
    }
    const regexStr =
      '^' +
      pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*') +
      '$';
    return new RegExp(regexStr).test(normalized);
  });
};

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (Postman, curl, health checks) or configured origins
      if (!origin || isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(new AppError('Origin not allowed by CORS policy', 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request body parsing with size limits
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint (before rate limiter so platform health checks are never throttled)
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Humanli Helpdesk API is running',
    timestamp: new Date().toISOString(),
  });
});

// Apply general rate limiter to API routes
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);

// Centralized 404 & Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
