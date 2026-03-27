import { Router } from 'express';
import prisma from '../lib/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// Overview KPIs
router.get('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const totalQuotes = await prisma.estimate.count();
    const estimates = await prisma.estimate.findMany({
      select: { total: true, status: true, createdAt: true, createdBy: true },
    });

    const pipelineValue = estimates
      .filter(e => e.status === 'DRAFT' || e.status === 'SENT')
      .reduce((sum, e) => sum + Number(e.total), 0);

    const avgQuote = estimates.length > 0
      ? estimates.reduce((sum, e) => sum + Number(e.total), 0) / estimates.length
      : 0;

    const last30 = estimates.filter(e => {
      const d = new Date(e.createdAt);
      return (Date.now() - d.getTime()) < 30 * 24 * 60 * 60 * 1000;
    });
    const accepted = last30.filter(e => e.status === 'ACCEPTED').length;
    const winRate = last30.length > 0 ? Math.round((accepted / last30.length) * 100) : 0;

    const thisWeek = estimates.filter(e => {
      const d = new Date(e.createdAt);
      return (Date.now() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
    }).length;

    const statusCounts = {
      DRAFT: estimates.filter(e => e.status === 'DRAFT').length,
      SENT: estimates.filter(e => e.status === 'SENT').length,
      ACCEPTED: estimates.filter(e => e.status === 'ACCEPTED').length,
      REJECTED: estimates.filter(e => e.status === 'REJECTED').length,
    };

    res.json({ totalQuotes, pipelineValue, avgQuote, winRate, thisWeek, statusCounts });
  } catch {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Quotes by month
router.get('/quotes-by-month', authenticate, requireRole('ADMIN'), async (_req, res) => {
  try {
    const estimates = await prisma.estimate.findMany({
      select: { total: true, createdAt: true, status: true },
      orderBy: { createdAt: 'asc' },
    });

    const monthlyData: Record<string, { month: string; count: number; value: number }> = {};
    estimates.forEach(est => {
      const d = new Date(est.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyData[key]) monthlyData[key] = { month: label, count: 0, value: 0 };
      monthlyData[key].count++;
      monthlyData[key].value += Number(est.total);
    });

    res.json(Object.values(monthlyData).slice(-12));
  } catch {
    res.status(500).json({ error: 'Failed to fetch monthly data' });
  }
});

// Quotes by status
router.get('/quotes-by-status', authenticate, requireRole('ADMIN'), async (_req, res) => {
  try {
    const counts = await prisma.estimate.groupBy({
      by: ['status'],
      _count: { status: true },
    });
    res.json(counts.map(c => ({ status: c.status, count: c._count.status })));
  } catch {
    res.status(500).json({ error: 'Failed to fetch status data' });
  }
});

// Top quoted items
router.get('/top-items', authenticate, requireRole('ADMIN'), async (_req, res) => {
  try {
    const items = await prisma.lineItem.groupBy({
      by: ['itemNumber'],
      _sum: { quantity: true, totalPrice: true },
      _count: { itemNumber: true },
      orderBy: { _count: { itemNumber: 'desc' } },
      take: 10,
    });
    res.json(items.map(i => ({
      itemNumber: i.itemNumber,
      timesQuoted: i._count.itemNumber,
      totalQuantity: Number(i._sum.quantity),
      totalValue: Number(i._sum.totalPrice),
    })));
  } catch {
    res.status(500).json({ error: 'Failed to fetch top items' });
  }
});

// Estimator performance
router.get('/estimator-performance', authenticate, requireRole('ADMIN'), async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'ESTIMATOR'] } },
      select: { id: true, name: true, role: true },
    });

    const performance = await Promise.all(users.map(async user => {
      const estimates = await prisma.estimate.findMany({
        where: { createdBy: user.id },
        select: { total: true, status: true },
      });
      const quotesCreated = estimates.length;
      const totalValue = estimates.reduce((sum, e) => sum + Number(e.total), 0);
      const acceptedCount = estimates.filter(e => e.status === 'ACCEPTED').length;
      const winRate = quotesCreated > 0 ? Math.round((acceptedCount / quotesCreated) * 100) : 0;
      const avgSize = quotesCreated > 0 ? totalValue / quotesCreated : 0;

      return { name: user.name, role: user.role, quotesCreated, totalValue, winRate, avgSize };
    }));

    res.json(performance.filter(p => p.quotesCreated > 0));
  } catch {
    res.status(500).json({ error: 'Failed to fetch performance' });
  }
});

export default router;
