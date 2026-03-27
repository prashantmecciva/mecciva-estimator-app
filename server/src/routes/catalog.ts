import { Router } from 'express';
import prisma from '../lib/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { generateCatalogTemplate, generateCatalogExport } from '../services/excel.service';
import { logActivity } from '../services/activity.service';

const router = Router();

// Public: list active catalog items
router.get('/', async (req, res) => {
  try {
    const { category, search, includeInactive } = req.query;
    const where: any = {};
    if (!includeInactive) where.isActive = true;
    if (category && category !== 'All') where.category = category as string;
    if (search) {
      where.OR = [
        { itemNumber: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    const items = await prisma.catalogItem.findMany({ where, orderBy: { category: 'asc' } });
    res.json(items);
  } catch {
    res.status(500).json({ error: 'Failed to fetch catalog' });
  }
});

// Admin: create item
router.post('/', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const item = await prisma.catalogItem.create({ data: req.body });
    await logActivity({
      userId: req.user!.id, action: 'CATALOG_CREATE',
      entityType: 'CatalogItem', entityId: item.id,
      details: { itemNumber: item.itemNumber },
    });
    res.status(201).json(item);
  } catch (error: any) {
    if (error.code === 'P2002') return res.status(409).json({ error: 'Item number already exists' });
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// Admin: update item (with price history tracking)
router.put('/:id', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const existing = await prisma.catalogItem.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: 'Item not found' });

    // Track price change
    if (req.body.listPrice !== undefined && Number(req.body.listPrice) !== Number(existing.listPrice)) {
      await prisma.priceHistory.create({
        data: {
          catalogItemId: existing.id,
          oldPrice: existing.listPrice,
          newPrice: req.body.listPrice,
          changedBy: req.user!.name,
          source: 'MANUAL',
        },
      });
    }

    const item = await prisma.catalogItem.update({ where: { id: req.params.id }, data: req.body });
    await logActivity({
      userId: req.user!.id, action: 'CATALOG_UPDATE',
      entityType: 'CatalogItem', entityId: item.id,
      details: { itemNumber: item.itemNumber, changes: req.body },
    });
    res.json(item);
  } catch {
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// Admin: soft delete
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const item = await prisma.catalogItem.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    await logActivity({
      userId: req.user!.id, action: 'CATALOG_DELETE',
      entityType: 'CatalogItem', entityId: item.id,
      details: { itemNumber: item.itemNumber },
    });
    res.json(item);
  } catch {
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// GET /template - Download catalog import template
router.get('/template', async (_, res) => {
  try {
    const buffer = await generateCatalogTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=Mecciva_Catalog_Template.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate template' });
  }
});

// GET /export - Export full catalog
router.get('/export', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { category } = req.query;
    const where: any = {};
    if (category && category !== 'All') where.category = category;
    const items = await prisma.catalogItem.findMany({ where, orderBy: { category: 'asc' } });
    const buffer = await generateCatalogExport(items);
    const date = new Date().toISOString().split('T')[0];
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Mecciva_Catalog_${date}.xlsx`);
    await logActivity({
      userId: req.user!.id, action: 'CATALOG_EXPORT',
      entityType: 'CatalogItem',
      details: { itemCount: items.length },
    });
    res.send(buffer);
  } catch {
    res.status(500).json({ error: 'Failed to export catalog' });
  }
});

// POST /import - Import catalog items with validation
router.post('/import', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { items } = req.body; // Array of {itemNumber, description, unit, listPrice, category}
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No items provided' });
    }
    if (items.length > 500) {
      return res.status(400).json({ error: 'Maximum 500 items per import' });
    }

    const validUnits = ['SL', 'ea', 'ft', 'roll', 'ba'];
    const validCategories = ['Curtain Wall', 'Thermal', 'Storefront', 'Accessories', 'Hardware'];
    const errors: any[] = [];
    const validItems: any[] = [];
    const duplicates: any[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const rowErrors: string[] = [];
      const row = i + 1;

      if (!item.itemNumber || typeof item.itemNumber !== 'string' || item.itemNumber.length < 3 || item.itemNumber.length > 15) {
        rowErrors.push('item_number: required, 3-15 alphanumeric chars');
      }
      if (!item.description || item.description.length < 5 || item.description.length > 200) {
        rowErrors.push('description: required, 5-200 chars');
      }
      if (!item.unit || !validUnits.includes(item.unit)) {
        rowErrors.push(`unit: must be one of ${validUnits.join(', ')}`);
      }
      if (!item.listPrice || isNaN(Number(item.listPrice)) || Number(item.listPrice) <= 0) {
        rowErrors.push('list_price: must be a positive number');
      }
      if (!item.category || !validCategories.includes(item.category)) {
        rowErrors.push(`category: must be one of ${validCategories.join(', ')}`);
      }

      if (rowErrors.length > 0) {
        errors.push({ row, itemNumber: item.itemNumber, errors: rowErrors });
        continue;
      }

      // Check for duplicates in database
      const existing = await prisma.catalogItem.findUnique({ where: { itemNumber: item.itemNumber } });
      if (existing) {
        duplicates.push({
          itemNumber: item.itemNumber,
          existingPrice: Number(existing.listPrice),
          newPrice: Number(item.listPrice),
          existingDescription: existing.description,
          newDescription: item.description,
          hasChanges: Number(existing.listPrice) !== Number(item.listPrice) || existing.description !== item.description,
        });
      } else {
        validItems.push(item);
      }
    }

    res.json({
      validItems: validItems.length,
      duplicates,
      errors,
      newItems: validItems,
      summary: {
        total: items.length,
        valid: validItems.length,
        duplicates: duplicates.length,
        errors: errors.length,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Import validation failed' });
  }
});

// POST /import/confirm - Confirm import after validation
router.post('/import/confirm', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { newItems, duplicateActions } = req.body;
    // newItems: array of items to create
    // duplicateActions: array of {itemNumber, action: 'skip'|'updatePrice'|'replaceAll', data}

    let created = 0;
    let updated = 0;
    let skipped = 0;

    // Create new items
    if (newItems && Array.isArray(newItems)) {
      for (const item of newItems) {
        await prisma.catalogItem.create({
          data: {
            itemNumber: item.itemNumber,
            description: item.description,
            unit: item.unit,
            listPrice: Number(item.listPrice),
            category: item.category,
          },
        });
        created++;
      }
    }

    // Handle duplicates
    if (duplicateActions && Array.isArray(duplicateActions)) {
      for (const dup of duplicateActions) {
        if (dup.action === 'skip') {
          skipped++;
          continue;
        }
        const existing = await prisma.catalogItem.findUnique({ where: { itemNumber: dup.itemNumber } });
        if (!existing) continue;

        if (dup.action === 'updatePrice') {
          await prisma.priceHistory.create({
            data: {
              catalogItemId: existing.id,
              oldPrice: existing.listPrice,
              newPrice: dup.data.listPrice,
              changedBy: req.user!.name,
              source: 'CSV_IMPORT',
            },
          });
          await prisma.catalogItem.update({
            where: { itemNumber: dup.itemNumber },
            data: { listPrice: Number(dup.data.listPrice) },
          });
          updated++;
        } else if (dup.action === 'replaceAll') {
          await prisma.priceHistory.create({
            data: {
              catalogItemId: existing.id,
              oldPrice: existing.listPrice,
              newPrice: dup.data.listPrice,
              changedBy: req.user!.name,
              source: 'CSV_IMPORT',
            },
          });
          await prisma.catalogItem.update({
            where: { itemNumber: dup.itemNumber },
            data: {
              description: dup.data.description,
              unit: dup.data.unit,
              listPrice: Number(dup.data.listPrice),
              category: dup.data.category,
            },
          });
          updated++;
        }
      }
    }

    await logActivity({
      userId: req.user!.id, action: 'CATALOG_IMPORT',
      entityType: 'CatalogItem',
      details: { created, updated, skipped },
    });

    res.json({ success: true, created, updated, skipped });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Import failed' });
  }
});

// POST /bulk-price-update - Percentage price adjustment
router.post('/bulk-price-update', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { itemIds, percentChange } = req.body;
    if (!Array.isArray(itemIds) || itemIds.length === 0) {
      return res.status(400).json({ error: 'No items selected' });
    }
    if (typeof percentChange !== 'number' || percentChange < -50 || percentChange > 100) {
      return res.status(400).json({ error: 'Percentage must be between -50 and 100' });
    }

    const multiplier = 1 + (percentChange / 100);
    let updated = 0;

    for (const id of itemIds) {
      const item = await prisma.catalogItem.findUnique({ where: { id } });
      if (!item) continue;

      const newPrice = Math.round(Number(item.listPrice) * multiplier * 100) / 100;
      await prisma.priceHistory.create({
        data: {
          catalogItemId: item.id,
          oldPrice: item.listPrice,
          newPrice,
          changedBy: req.user!.name,
          source: 'BULK_UPDATE',
        },
      });
      await prisma.catalogItem.update({
        where: { id },
        data: { listPrice: newPrice },
      });
      updated++;
    }

    await logActivity({
      userId: req.user!.id, action: 'BULK_PRICE_UPDATE',
      entityType: 'CatalogItem',
      details: { itemCount: updated, percentChange },
    });

    res.json({ success: true, updated, percentChange });
  } catch {
    res.status(500).json({ error: 'Bulk price update failed' });
  }
});

// GET /:id/price-history - Get price history for item
router.get('/:id/price-history', authenticate, async (req: AuthRequest, res) => {
  try {
    const history = await prisma.priceHistory.findMany({
      where: { catalogItemId: req.params.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json(history);
  } catch {
    res.status(500).json({ error: 'Failed to fetch price history' });
  }
});

export default router;
