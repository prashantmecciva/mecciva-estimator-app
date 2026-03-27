import { Router } from 'express';
import prisma from '../lib/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { generateExcel, generateBulkExport } from '../services/excel.service';
import { generateQuotePDFHTML } from '../services/pdf.service';
import { sendEstimateEmail } from '../services/email.service';
import { validateEstimate } from '../services/validation.service';
import { logActivity } from '../services/activity.service';

const router = Router();

// List estimates
router.get('/', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const estimates = await prisma.estimate.findMany({
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(estimates);
  } catch {
    res.status(500).json({ error: 'Failed to fetch estimates' });
  }
});

// Get single estimate
router.get('/:id', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const estimate = await prisma.estimate.findUnique({
      where: { id: req.params.id },
      include: {
        lineItems: { orderBy: { sortOrder: 'asc' } },
        creator: { select: { name: true, email: true } },
        versions: { orderBy: { version: 'desc' }, take: 10 },
      },
    });
    if (!estimate) return res.status(404).json({ error: 'Estimate not found' });
    res.json(estimate);
  } catch {
    res.status(500).json({ error: 'Failed to fetch estimate' });
  }
});

// Create estimate
router.post('/', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const { projectName, clientName, clientEmail, discountPct, taxRate, notes, lineItems } = req.body;
    const year = new Date().getFullYear();
    const count = await prisma.estimate.count();
    const mcqReference = `MCQ-${year}-${String(count + 1).padStart(4, '0')}`;
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    const subtotal = lineItems?.reduce((sum: number, li: any) => sum + (li.quantity * li.unitPrice), 0) || 0;
    const discount = subtotal * ((discountPct || 38) / 100);
    const netAmount = subtotal - discount;
    const taxAmount = netAmount * ((taxRate || 10.5) / 100);
    const total = netAmount + taxAmount;
    const tierBadge = total > 100000 ? 'ELITE' : total > 25000 ? 'PRO' : 'STARTER';

    const estimate = await prisma.estimate.create({
      data: {
        mcqReference, projectName, clientName, clientEmail,
        discountPct: discountPct || 38, taxRate: taxRate || 10.5,
        subtotal, discount, netAmount, taxAmount, total,
        validUntil, notes, tierBadge, xpEarned: 700,
        createdBy: req.user!.id,
        lineItems: lineItems ? {
          create: lineItems.map((li: any, i: number) => ({
            lineNumber: i + 1, itemNumber: li.itemNumber, description: li.description,
            quantity: li.quantity, unit: li.unit, unitPrice: li.unitPrice,
            totalPrice: li.quantity * li.unitPrice, sortOrder: i,
            catalogItemId: li.catalogItemId || undefined,
          })),
        } : undefined,
      },
      include: { lineItems: true },
    });

    await logActivity({
      userId: req.user!.id, action: 'ESTIMATE_CREATE',
      entityType: 'Estimate', entityId: estimate.id,
      details: { mcqReference, projectName, total },
    });

    res.status(201).json(estimate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create estimate' });
  }
});

// Update estimate (with versioning for non-DRAFT)
router.put('/:id', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const existing = await prisma.estimate.findUnique({
      where: { id: req.params.id },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } }, versions: true },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });

    // Create version snapshot if estimate is SENT or ACCEPTED
    if (existing.status === 'SENT' || existing.status === 'ACCEPTED') {
      const versionNum = (existing.versions?.length || 0) + 1;
      await prisma.estimateVersion.create({
        data: {
          estimateId: existing.id,
          version: versionNum,
          data: {
            lineItems: existing.lineItems,
            subtotal: existing.subtotal,
            discount: existing.discount,
            netAmount: existing.netAmount,
            taxAmount: existing.taxAmount,
            total: existing.total,
            discountPct: existing.discountPct,
          },
          changedBy: req.user!.name,
          changeNotes: req.body.changeNotes || `Updated by ${req.user!.name}`,
        },
      });
    }

    const { lineItems, changeNotes, ...data } = req.body;

    if (lineItems) {
      await prisma.lineItem.deleteMany({ where: { estimateId: req.params.id } });
      const subtotal = lineItems.reduce((sum: number, li: any) => sum + (li.quantity * li.unitPrice), 0);
      const discountPct = data.discountPct || Number(existing.discountPct) || 38;
      const taxRate = data.taxRate || Number(existing.taxRate) || 10.5;
      const discountAmt = subtotal * (discountPct / 100);
      const netAmount = subtotal - discountAmt;
      const taxAmount = netAmount * (taxRate / 100);
      const total = netAmount + taxAmount;
      const tierBadge = total > 100000 ? 'ELITE' : total > 25000 ? 'PRO' : 'STARTER';
      data.subtotal = subtotal;
      data.discount = discountAmt;
      data.netAmount = netAmount;
      data.taxAmount = taxAmount;
      data.total = total;
      data.tierBadge = tierBadge;
    }

    const estimate = await prisma.estimate.update({
      where: { id: req.params.id },
      data: {
        ...data,
        ...(lineItems ? {
          lineItems: {
            create: lineItems.map((li: any, i: number) => ({
              lineNumber: i + 1, itemNumber: li.itemNumber, description: li.description,
              quantity: li.quantity, unit: li.unit, unitPrice: li.unitPrice,
              totalPrice: li.quantity * li.unitPrice, sortOrder: i,
              catalogItemId: li.catalogItemId || undefined,
            })),
          },
        } : {}),
      },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });

    await logActivity({
      userId: req.user!.id, action: 'ESTIMATE_UPDATE',
      entityType: 'Estimate', entityId: estimate.id,
      details: { mcqReference: estimate.mcqReference },
    });

    res.json(estimate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update estimate' });
  }
});

// Update status
router.patch('/:id/status', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const estimate = await prisma.estimate.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
    });
    await logActivity({
      userId: req.user!.id, action: 'ESTIMATE_STATUS_CHANGE',
      entityType: 'Estimate', entityId: estimate.id,
      details: { status: req.body.status, mcqReference: estimate.mcqReference },
    });
    res.json(estimate);
  } catch {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Excel export
router.get('/:id/excel', async (req, res) => {
  try {
    const estimate = await prisma.estimate.findUnique({
      where: { id: req.params.id },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!estimate) return res.status(404).json({ error: 'Estimate not found' });
    const buffer = await generateExcel(estimate);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${estimate.mcqReference}_${estimate.projectName.replace(/[^a-zA-Z0-9]/g,'_')}.xlsx`);
    res.send(buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate Excel' });
  }
});

// PDF export (returns HTML for client-side rendering)
router.get('/:id/pdf', async (req, res) => {
  try {
    const estimate = await prisma.estimate.findUnique({
      where: { id: req.params.id },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!estimate) return res.status(404).json({ error: 'Estimate not found' });
    const html = generateQuotePDFHTML(estimate);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch {
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// Email quote to client
router.post('/:id/email', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const { to, cc, senderName } = req.body;
    if (!to) return res.status(400).json({ error: 'Recipient email required' });
    const result = await sendEstimateEmail({
      estimateId: req.params.id, to, cc, senderName: senderName || req.user!.name,
    });
    await logActivity({
      userId: req.user!.id, action: 'ESTIMATE_SEND',
      entityType: 'Estimate', entityId: req.params.id,
      details: { to, cc, status: result.success ? 'sent' : 'failed' },
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// AI Validate
router.post('/:id/validate', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const result = await validateEstimate(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Validation failed' });
  }
});

// Clone estimate
router.post('/:id/clone', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const original = await prisma.estimate.findUnique({
      where: { id: req.params.id },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!original) return res.status(404).json({ error: 'Not found' });

    const year = new Date().getFullYear();
    const count = await prisma.estimate.count();
    const mcqReference = `MCQ-${year}-${String(count + 1).padStart(4, '0')}`;
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    const clone = await prisma.estimate.create({
      data: {
        mcqReference, projectName: `${original.projectName} (Copy)`,
        clientName: original.clientName, clientEmail: original.clientEmail,
        status: 'DRAFT', discountPct: original.discountPct, taxRate: original.taxRate,
        subtotal: original.subtotal, discount: original.discount,
        netAmount: original.netAmount, taxAmount: original.taxAmount,
        total: original.total, validUntil, notes: original.notes,
        tierBadge: original.tierBadge, xpEarned: 0,
        createdBy: req.user!.id,
        lineItems: {
          create: original.lineItems.map((li, i) => ({
            lineNumber: i + 1, itemNumber: li.itemNumber, description: li.description,
            quantity: li.quantity, unit: li.unit, unitPrice: li.unitPrice,
            totalPrice: li.totalPrice, sortOrder: i,
          })),
        },
      },
      include: { lineItems: true },
    });

    await logActivity({
      userId: req.user!.id, action: 'ESTIMATE_CLONE',
      entityType: 'Estimate', entityId: clone.id,
      details: { originalMCQ: original.mcqReference, newMCQ: mcqReference },
    });

    res.status(201).json(clone);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to clone estimate' });
  }
});

// Get versions
router.get('/:id/versions', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const versions = await prisma.estimateVersion.findMany({
      where: { estimateId: req.params.id },
      orderBy: { version: 'desc' },
    });
    res.json(versions);
  } catch {
    res.status(500).json({ error: 'Failed to fetch versions' });
  }
});

// Bulk export
router.post('/bulk-export', authenticate, requireRole('ADMIN', 'ESTIMATOR'), async (req: AuthRequest, res) => {
  try {
    const { ids } = req.body;
    const estimates = await prisma.estimate.findMany({
      where: { id: { in: ids } },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    const buffer = await generateBulkExport(estimates);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=Mecciva_Estimates_Bulk.xlsx');
    res.send(buffer);
  } catch {
    res.status(500).json({ error: 'Failed to bulk export' });
  }
});

// Public: get quote by share token
router.get('/share/:token', async (req, res) => {
  try {
    const estimate = await prisma.estimate.findUnique({
      where: { shareToken: req.params.token },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!estimate) return res.status(404).json({ error: 'Quote not found' });
    if (new Date() > estimate.validUntil) return res.status(410).json({ error: 'Quote has expired' });
    res.json(estimate);
  } catch {
    res.status(500).json({ error: 'Failed to fetch quote' });
  }
});

// Public: share token Excel export
router.get('/share/:token/excel', async (req, res) => {
  try {
    const estimate = await prisma.estimate.findUnique({
      where: { shareToken: req.params.token },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!estimate) return res.status(404).json({ error: 'Quote not found' });
    const buffer = await generateExcel(estimate);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${estimate.mcqReference}.xlsx`);
    res.send(buffer);
  } catch {
    res.status(500).json({ error: 'Failed to generate Excel' });
  }
});

// Public: share token PDF
router.get('/share/:token/pdf', async (req, res) => {
  try {
    const estimate = await prisma.estimate.findUnique({
      where: { shareToken: req.params.token },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!estimate) return res.status(404).json({ error: 'Quote not found' });
    const html = generateQuotePDFHTML(estimate);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch {
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// Public: approve/reject via token
router.post('/share/:token/approve', async (req, res) => {
  try {
    const estimate = await prisma.estimate.update({
      where: { shareToken: req.params.token },
      data: { status: 'ACCEPTED' },
    });
    res.json({ success: true, status: 'ACCEPTED' });
  } catch {
    res.status(500).json({ error: 'Failed to approve' });
  }
});

router.post('/share/:token/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    const estimate = await prisma.estimate.update({
      where: { shareToken: req.params.token },
      data: { status: 'REJECTED', notes: reason ? `Rejected: ${reason}` : 'Rejected by client' },
    });
    res.json({ success: true, status: 'REJECTED' });
  } catch {
    res.status(500).json({ error: 'Failed to reject' });
  }
});

export default router;
