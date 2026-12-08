require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const lessonRoutes = require('./routes/lessonRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');

const app = express();

// Security HTTP headers
app.use(
  helmet({
    frameguard: { action: 'deny' },
  })
);

// Strict CORS configuration allowing configured frontend origin(s) and local Vite dev server
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([...configuredOrigins, 'http://localhost:5173'])
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g., health checks, curl, Thunder Client)
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      const corsError = new Error('Not allowed by CORS');
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);

// Parse incoming JSON payloads with a safe size limit
app.use(express.json({ limit: '1mb' }));

// Health check endpoint verifying both Express and PostgreSQL connectivity
app.get('/api/health', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT NOW() AS current_time');
    return res.status(200).json({
      success: true,
      message: 'API and PostgreSQL database are healthy',
      data: {
        timestamp: result.rows[0].current_time,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api', lessonRoutes);
app.use('/api', assignmentRoutes);

// Fallback handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    data: null,
  });
});

// Centralized error handler (must be registered last)
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = Number(process.env.PORT) || 5000;

  const onListen = () => {
    console.log(`Server running on port ${PORT}`);
  };

  if (process.env.NODE_ENV === 'production') {
    app.listen(PORT, onListen);
  } else {
    app.listen(PORT, '127.0.0.1', onListen);
  }
}

module.exports = app;
