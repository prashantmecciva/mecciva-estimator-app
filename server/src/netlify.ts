import serverless from 'serverless-http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import catalogRoutes from './routes/catalog';
import estimateRoutes from './routes/estimates';
import wizardRoutes from './routes/wizard';
import userRoutes from './routes/users';
import analyticsRoutes from './routes/analytics';

dotenv.config();

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Routes - mounted at /api/ since Netlify redirects /.netlify/functions/api/* to here
app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/estimates', estimateRoutes);
app.use('/api/wizard', wizardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/api/health', (_, res) => res.json({ status: 'ok', service: 'Mecciva Estimator API' }));

export const handler = serverless(app);
