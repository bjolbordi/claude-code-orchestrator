import 'express-async-errors';
import express from 'express';
import { connectDatabase, setupGracefulShutdown } from '@gallery-fotoatelier/database';
import { applySecurityMiddleware } from './middleware/security.middleware';
import { errorHandler } from './middleware/error-handler.middleware';
import { authRoutes } from './routes/auth.routes';
import { publicRoutes } from './routes/public.routes';
import { adminRoutes } from './routes/admin.routes';

const app = express();
const PORT = parseInt(process.env.API_PORT || '3000', 10);

// Security middleware (helmet, cors, rate limiting, body parsing)
applySecurityMiddleware(app);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1', publicRoutes);
app.use('/api/v1/admin', adminRoutes);

// Global error handler (must be last)
app.use(errorHandler);

(async () => {
  await connectDatabase();
  const server = app.listen(PORT, () => {
    console.log(`[API] Server running on port ${PORT}`);
  });
  setupGracefulShutdown(server);
})();

export default app;
