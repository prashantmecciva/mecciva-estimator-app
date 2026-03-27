import serverless from 'serverless-http';
import express from 'express';
import cors from 'cors';
import authRoutes from '../../server/src/routes/auth';
import catalogRoutes from '../../server/src/routes/catalog';
import estimateRoutes from '../../server/src/routes/estimates';
import wizardRoutes from '../../server/src/routes/wizard';
import userRoutes from '../../server/src/routes/users';
import analyticsRoutes from '../../server/src/routes/analytics';
import activityRoutes from '../../server/src/routes/activity';
import systemRoutes from '../../server/src/routes/systems';
import ocrRoutes from '../../server/src/routes/ocr';

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Routes - serverless-http strips the function base path,
// so Express sees the path after the redirect splat
app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/estimates', estimateRoutes);
app.use('/api/wizard', wizardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/activity-log', activityRoutes);
app.use('/api/systems', systemRoutes);
app.use('/api/ocr', ocrRoutes);

app.get('/api/health', (_, res) =>
  res.json({ status: 'ok', service: 'Mecciva Estimator API' })
);

export const handler = serverless(app);
