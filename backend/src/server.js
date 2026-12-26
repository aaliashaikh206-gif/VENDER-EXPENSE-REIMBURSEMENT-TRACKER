import dotenv from 'dotenv';
dotenv.config({ path: new URL('../.env', import.meta.url) });
import cors from 'cors';
import express from 'express';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import expenseRoutes from './routes/expenses.js';
import companyRoutes from './routes/company.js';
import settingsRoutes from './routes/settings.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';
import { protect, requireManager } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { seedDatabase } from './seed.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

app.post('/api/seed/reset', protect, requireManager, async (_req, res, next) => {
  try {
    const summary = await seedDatabase();
    res.json({ ok: true, summary });
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

export { app };

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  startServer();
}
