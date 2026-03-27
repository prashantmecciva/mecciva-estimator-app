import { Router } from 'express';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { getActivityLogs } from '../services/activity.service';

const router = Router();

router.get('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { page, limit, action, userId, entityType } = req.query;
    const result = await getActivityLogs({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      action: action as string,
      userId: userId as string,
      entityType: entityType as string,
    });
    res.json(result);
  } catch {
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});

export default router;
