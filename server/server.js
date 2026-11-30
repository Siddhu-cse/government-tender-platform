import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { MongoClient } from 'mongodb';
import { ensureBusinessProfileIndexes } from './models/BusinessProfile.js';
import { ensureNotificationIndexes } from './models/Notification.js';
import { ensureSavedTenderIndexes } from './models/SavedTender.js';
import { ensureTenderIndexes } from './models/Tender.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createBusinessRouter } from './routes/businessRoutes.js';
import { createBusinessProfileRouter } from './routes/businessProfileRoutes.js';
import { createNotificationRouter } from './routes/notificationRoutes.js';
import { createSavedTenderRouter } from './routes/savedTenderRoutes.js';
import { createTenderRouter } from './routes/tenderRoutes.js';
import { createAiTenderRouter } from './routes/aiTenderRoutes.js';

import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
let database;

app.set('trust proxy', 1);

const defaultAllowedOrigins = [
  'http://localhost:5174',
  'http://localhost:5173',
  'http://localhost:3000'
];

const envAllowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/$/, ''))
  : [];

const allowedOrigins = [...defaultAllowedOrigins, ...envAllowedOrigins];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/$/, '');
    if (
      allowedOrigins.includes(normalized) ||
      normalized.endsWith('.onrender.com') ||
      normalized.endsWith('.vercel.app')
    ) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', createAuthRouter(() => database));
app.use('/api/business-profile', createBusinessProfileRouter(() => database));
app.use('/api/business', createBusinessRouter(() => database));
app.use('/api/tenders', createTenderRouter(() => database));
app.use('/api/saved-tenders', createSavedTenderRouter(() => database));
app.use('/api/notifications', createNotificationRouter(() => database));
app.use('/api/ai-tenders', createAiTenderRouter(() => database));

app.get('/api/health', (req, res) => {
  const isReady = Boolean(database);
  res.status(isReady ? 200 : 503).json({
    success: isReady,
    status: isReady ? 'ok' : 'unavailable',
    message: isReady
      ? 'Backend API and database are working successfully'
      : 'Backend database is not connected',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend static build files if present
const clientDistPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientDistPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexHtml = path.join(clientDistPath, 'index.html');
  res.sendFile(indexHtml, (err) => {
    if (err) {
      next();
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.'
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.'
    });
  }

  console.error('API request failed:', error.message);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.'
  });
});

export default app;

if (process.env.NODE_ENV !== 'test' && process.argv[1] && process.argv[1].endsWith('server.js')) {
  const startServer = async () => {
    // MongoDB is optional — site will load without it (login/API features disabled)
    if (process.env.MONGODB_URI) {
      try {
        const client = new MongoClient(process.env.MONGODB_URI);
        await client.connect();
        console.log('MongoDB Connected Successfully');
        database = client.db(process.env.MONGODB_DB_NAME || 'government_tender');
        await database.collection('users').createIndex({ normalizedEmail: 1 }, { unique: true });
        await ensureBusinessProfileIndexes(database.collection('businessProfiles'));
        await ensureSavedTenderIndexes(database.collection('savedTenders'));
        await ensureTenderIndexes(database.collection('tenders'));
        await ensureNotificationIndexes(database.collection('notifications'));
        console.log('Database indexes created successfully');
      } catch (err) {
        console.warn('MongoDB connection failed — running without database:', err.message);
      }
    } else {
      console.warn('MONGODB_URI not set — running in demo mode (database features disabled)');
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  };

  startServer().catch((error) => {
    console.error('Unable to start the server:', error.message);
    process.exitCode = 1;
  });
}
