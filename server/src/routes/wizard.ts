import { Router } from 'express';
import prisma from '../lib/prisma';
import { generateQuoteWithAI } from '../services/ai.service';

const router = Router();

router.post('/generate', async (req, res) => {
  try {
    const { projectName, contactName, contactEmail, systemTypes, finishType, customColor, thermalBreak, quantities, accessories, notes } = req.body;

    // Generate line items using AI or fallback to direct mapping
    let lineItems;
    try {
      lineItems = await generateQuoteWithAI({
        projectName, systemTypes, finishType, customColor, thermalBreak, quantities, accessories,
      });
    } catch (aiError) {
      console.warn('AI generation failed, using direct catalog mapping:', aiError);
      lineItems = await directCatalogMapping({ quantities, accessories, thermalBreak });
    }

    // Calculate totals
    const subtotal = lineItems.reduce((sum: number, li: any) => sum + li.totalPrice, 0);
    const discountPct = 38;
    const taxRate = 10.5;
    const discount = subtotal * (discountPct / 100);
    const netAmount = subtotal - discount;
    const taxAmount = netAmount * (taxRate / 100);
    const total = netAmount + taxAmount;
    const tierBadge = total > 100000 ? 'ELITE' : total > 25000 ? 'PRO' : 'STARTER';

    const year = new Date().getFullYear();
    const count = await prisma.estimate.count();
    const mcqReference = `MCQ-${year}-${String(count + 1).padStart(4, '0')}`;
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    const estimate = await prisma.estimate.create({
      data: {
        mcqReference,
        projectName,
        clientName: contactName,
        clientEmail: contactEmail,
        discountPct,
        taxRate,
        subtotal,
        discount,
        netAmount,
        taxAmount,
        total,
        validUntil,
        notes,
        tierBadge,
        xpEarned: 700,
        wizardData: { projectName, contactName, contactEmail, systemTypes, finishType, customColor, thermalBreak, quantities, accessories, notes },
        lineItems: {
          create: lineItems.map((li: any, i: number) => ({
            lineNumber: i + 1,
            itemNumber: li.itemNumber,
            description: li.description,
            quantity: li.quantity,
            unit: li.unit,
            unitPrice: li.unitPrice,
            totalPrice: li.totalPrice,
            sortOrder: i,
          })),
        },
      },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });

    res.json(estimate);
  } catch (error) {
    console.error('Quote generation error:', error);
    res.status(500).json({ error: 'Failed to generate quote' });
  }
});

// Direct catalog mapping fallback
async function directCatalogMapping(data: any) {
  const { quantities = {}, accessories = {}, thermalBreak } = data;
  const lineItems: any[] = [];

  const catalogItems = await prisma.catalogItem.findMany({ where: { isActive: true } });
  const catalogMap = new Map(catalogItems.map(item => [item.itemNumber, item]));

  // Map quantity fields to catalog items
  const quantityMappings: Record<string, string> = {
    verticalMullions: 'OPG2910',
    horizontals: 'OPG2900',
    headSill: 'OPG2978',
    perimeterPressurePlates: 'OPG2979',
    faceSnaps: 'OPG2912',
    pressurePlatesSmooth: 'OPG2902',
    horizontalFillers: 'OPG1901',
    systemsPressurePlates: 'OPG1902',
    pocketFillers: 'OPG1913',
  };

  for (const [field, itemNumber] of Object.entries(quantityMappings)) {
    const qty = Number(quantities[field]) || 0;
    if (qty > 0) {
      const catalog = catalogMap.get(itemNumber);
      if (catalog) {
        const wasteFactor = field === 'verticalMullions' ? 1.10 : field === 'horizontals' ? 1.05 : 1;
        const adjustedQty = Math.ceil(qty * wasteFactor);
        lineItems.push({
          itemNumber: catalog.itemNumber,
          description: catalog.description,
          quantity: adjustedQty,
          unit: catalog.unit,
          unitPrice: Number(catalog.listPrice),
          totalPrice: adjustedQty * Number(catalog.listPrice),
        });
      }
    }
  }

  // Map accessories
  const accessoryMappings: Record<string, string> = {
    tAnchors: 'LCW2550.7',
    shearBlocks: 'OPGUCH25.3',
    settingBlocks: 'SB581184',
    gaskets: 'OPG1985',
    endDams: 'OPG1983',
    antiWalk: 'AWB31612E',
    screws: 'OPG2087HS',
    verticalClosures: 'OPG025VC',
  };

  for (const [field, itemNumber] of Object.entries(accessoryMappings)) {
    const qty = Number(accessories[field]) || 0;
    if (qty > 0) {
      const catalog = catalogMap.get(itemNumber);
      if (catalog) {
        lineItems.push({
          itemNumber: catalog.itemNumber,
          description: catalog.description,
          quantity: qty,
          unit: catalog.unit,
          unitPrice: Number(catalog.listPrice),
          totalPrice: qty * Number(catalog.listPrice),
        });
      }
    }
  }

  // Add thermal items if requested
  if (thermalBreak) {
    const thermalItems = ['TH443PD', 'TH432PD', 'TG523PD', 'TG426PD', 'TG202PD', 'TG215PD', 'TG203PD'];
    const baseQty = Number(quantities.verticalMullions) || 10;
    for (const itemNumber of thermalItems) {
      const catalog = catalogMap.get(itemNumber);
      if (catalog) {
        const qty = Math.ceil(baseQty * 0.5);
        lineItems.push({
          itemNumber: catalog.itemNumber,
          description: catalog.description,
          quantity: qty,
          unit: catalog.unit,
          unitPrice: Number(catalog.listPrice),
          totalPrice: qty * Number(catalog.listPrice),
        });
      }
    }
  }

  return lineItems;
}

export default router;
