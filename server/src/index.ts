import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import catalogRoutes from './routes/catalog';
import estimateRoutes from './routes/estimates';
import wizardRoutes from './routes/wizard';
import userRoutes from './routes/users';
import analyticsRoutes from './routes/analytics';
import activityRoutes from './routes/activity';
import systemRoutes from './routes/systems';
import ocrRoutes from './routes/ocr';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/estimates', estimateRoutes);
app.use('/api/wizard', wizardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/activity-log', activityRoutes);
app.use('/api/systems', systemRoutes);
app.use('/api/ocr', ocrRoutes);

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', service: 'Mecciva Estimator API' }));

// Only start the server when not in serverless mode
if (!process.env.NETLIFY) {
  app.listen(PORT, () => {
    console.log(`Mecciva Estimator API running on port ${PORT}`);
  });
}

export default app;
