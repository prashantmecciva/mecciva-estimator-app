import { Router } from 'express';
import prisma from '../lib/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// List all systems
router.get('/', async (_, res) => {
  try {
    const systems = await prisma.systemType.findMany({
      where: { isActive: true },
      include: {
        details: {
          include: { parts: { where: { isActive: true } } },
        },
      },
      orderBy: { code: 'asc' },
    });
    res.json(systems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch systems' });
  }
});

// Get system by code
router.get('/:code', async (req, res) => {
  try {
    const system = await prisma.systemType.findUnique({
      where: { code: req.params.code },
      include: {
        details: {
          include: { parts: { orderBy: { partDescription: 'asc' } } },
        },
      },
    });
    if (!system) return res.status(404).json({ error: 'System not found' });
    res.json(system);
  } catch {
    res.status(500).json({ error: 'Failed to fetch system' });
  }
});

// Match systems by dimensions
router.get('/match/dimensions', async (req, res) => {
  try {
    const { width, depth } = req.query;
    if (!width || !depth) return res.status(400).json({ error: 'Width and depth required' });

    const systems = await prisma.systemType.findMany({
      where: { isActive: true },
      include: {
        details: {
          include: { parts: { where: { isActive: true } } },
        },
      },
    });

    // Parse dimension strings to numbers for comparison
    const parseInches = (s: string): number => {
      const str = s.toString().replace(/"/g, '').trim();
      // Handle fractions like "2 1/2" or "4 3/4"
      const parts = str.split(/\s+/);
      if (parts.length === 2) {
        const [num, frac] = parts;
        const [n, d] = frac.split('/').map(Number);
        return Number(num) + (n / d);
      }
      if (str.includes('/')) {
        const [n, d] = str.split('/').map(Number);
        return n / d;
      }
      if (str.includes('-')) {
        // Handle "2-11/16" format
        const [whole, frac] = str.split('-');
        if (frac && frac.includes('/')) {
          const [n, d] = frac.split('/').map(Number);
          return Number(whole) + (n / d);
        }
      }
      return Number(str) || 0;
    };

    const targetW = parseInches(width as string);
    const targetD = parseInches(depth as string);

    // Score each system by distance from target dimensions
    const scored = systems.map(sys => {
      const sysW = parseInches(sys.width);
      const sysD = parseInches(sys.depth);
      const distance = Math.abs(sysW - targetW) + Math.abs(sysD - targetD);
      const exact = distance < 0.01;
      return { ...sys, distance, exact, parsedWidth: sysW, parsedDepth: sysD };
    }).sort((a, b) => a.distance - b.distance);

    const exactMatches = scored.filter(s => s.exact);
    const nearMatches = scored.filter(s => !s.exact).slice(0, 4);

    res.json({ exactMatches, nearMatches });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to match systems' });
  }
});

// Admin: update part price
router.put('/parts/:partId', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const part = await prisma.systemPart.update({
      where: { id: req.params.partId },
      data: { unitPrice: req.body.unitPrice, isActive: req.body.isActive },
    });
    res.json(part);
  } catch {
    res.status(500).json({ error: 'Failed to update part' });
  }
});

// Admin: create system
router.post('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const system = await prisma.systemType.create({
      data: req.body,
      include: { details: { include: { parts: true } } },
    });
    res.status(201).json(system);
  } catch (error: any) {
    if (error.code === 'P2002') return res.status(409).json({ error: 'System code already exists' });
    res.status(500).json({ error: 'Failed to create system' });
  }
});

// Generate line items from system + quantities
router.post('/generate-items', async (req, res) => {
  try {
    const { systemCode, detailQuantities } = req.body;
    // detailQuantities: { HEAD: 6, HORIZONTAL: 18, SILL: 6, VERTICAL: 56, JAMB: 12 }

    const system = await prisma.systemType.findUnique({
      where: { code: systemCode },
      include: {
        details: {
          include: { parts: { where: { isActive: true } } },
        },
      },
    });
    if (!system) return res.status(404).json({ error: 'System not found' });

    // Also look up prices from CatalogItem table
    const catalogItems = await prisma.catalogItem.findMany({ where: { isActive: true } });
    const catalogPriceMap = new Map(catalogItems.map(ci => [ci.itemNumber, Number(ci.listPrice)]));

    const lineItems: any[] = [];
    let lineNum = 1;

    for (const detail of system.details) {
      const qty = (detailQuantities as any)[detail.detailType] || 0;
      if (qty <= 0) continue;

      for (const part of detail.parts) {
        const price = part.unitPrice ? Number(part.unitPrice) : catalogPriceMap.get(part.partNumber) || 0;
        lineItems.push({
          lineNumber: lineNum++,
          itemNumber: part.partNumber,
          description: `${part.partDescription} - ${system.name} ${detail.detailType}`,
          quantity: qty,
          unit: 'SL',
          unitPrice: price,
          totalPrice: qty * price,
          sortOrder: lineNum - 2,
        });
      }
    }

    res.json({ system: system.code, systemName: system.name, lineItems });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate items' });
  }
});

export default router;
