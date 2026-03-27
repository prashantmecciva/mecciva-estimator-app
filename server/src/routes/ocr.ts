import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import prisma from '../lib/prisma';

const router = Router();

// POST /analyze - Send image(s) to Claude Vision for OCR
router.post('/analyze', async (req, res) => {
  try {
    const { images } = req.body;
    // images: array of { data: base64string, mediaType: 'image/jpeg' | 'image/png' }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: 'No images provided' });
    }
    if (images.length > 5) {
      return res.status(400).json({ error: 'Maximum 5 images allowed' });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured. Please set it in Netlify environment variables.' });
    }

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    // Build content blocks - handle both images and PDFs
    const fileContent: any[] = images.map((img: any) => {
      const mediaType = img.mediaType || 'image/jpeg';

      // PDF: use document type
      if (mediaType === 'application/pdf') {
        return {
          type: 'document' as const,
          source: {
            type: 'base64' as const,
            media_type: 'application/pdf' as const,
            data: img.data,
          },
        };
      }

      // Images: use image type (only jpeg, png, gif, webp are supported)
      const supportedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      const finalMediaType = supportedImageTypes.includes(mediaType) ? mediaType : 'image/jpeg';

      return {
        type: 'image' as const,
        source: {
          type: 'base64' as const,
          media_type: finalMediaType,
          data: img.data,
        },
      };
    });

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{
        role: 'user',
        content: [
          ...fileContent,
          {
            type: 'text',
            text: `You are Mecciva Estimator AI for AM Glazing Contractors.
Analyze this handwritten RFQ / requirements document and extract ALL information into structured JSON.

Extract:
1. job_name: Project/job name
2. systems: Array of glazing systems mentioned, each with:
   - type: "curtain_wall" | "storefront" | "doors_frames" | "windows" | "folding_system"
   - specification: full spec text (STC rating, OITC, alloy, finish, etc.)
   - alloy: "6061-T6" or "6063-T6"
   - finish: "Mill Finish" | "Kynar 500" | "Powder Coat" | etc.
   - thermal_break: true/false
   - dimensions: { width: "2 1/2\\"", depth: "7\\"" }
   - performance: { u_factor, crf, stc, oitc } (if mentioned)
3. assemblies: Array of assembly requirements with:
   - type: "head" | "sill" | "horizontal" | "jamb" | "vertical_mullion" | "pocket_filler"
   - quantity: number
   - length: stock length
   - notes: any special notes
4. hardware: Array of hardware/accessories with:
   - type: "anchors" | "shear_blocks" | "gaskets" | "end_dams" | "setting_blocks" | "anti_walk" | "screws" | "closure_plates" | "mid_span_clips"
   - quantity: number
   - unit: "ea" | "ft" | "pcs"
5. doors: If mentioned, array with dimensions, qty, hardware
6. windows: If mentioned, array with type, dimensions, qty
7. notes: Any special requirements, warranty info, references
8. raw_text: The full text as you read it from the image
9. confidence: 0-100 confidence score

Return ONLY valid JSON, no markdown code blocks.`,
          },
        ],
      }],
    });

    const content = message.content[0];
    if (content.type !== 'text') throw new Error('Unexpected response');

    let jsonStr = content.text.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    }

    const extracted = JSON.parse(jsonStr);
    res.json(extracted);
  } catch (error: any) {
    const rawMsg = error?.error?.message || error?.message || String(error);
    console.error('OCR analysis error:', rawMsg);

    let errMsg: string;
    if (error?.status === 401 || rawMsg.includes('401') || rawMsg.includes('auth')) {
      errMsg = 'Invalid API key. Please check ANTHROPIC_API_KEY.';
    } else if (rawMsg.includes('too large') || rawMsg.includes('size')) {
      errMsg = 'File is too large. Max ~5MB per image for Claude Vision.';
    } else if (rawMsg.includes('invalid_request') || rawMsg.includes('Could not process')) {
      errMsg = 'Image could not be processed. Try a clearer JPG/PNG photo or a smaller PDF.';
    } else if (rawMsg.includes('timeout') || rawMsg.includes('ETIMEDOUT')) {
      errMsg = 'Request timed out. Try uploading a smaller file.';
    } else {
      errMsg = `Analysis failed: ${rawMsg.substring(0, 150)}`;
    }
    res.status(500).json({ error: errMsg });
  }
});

// POST /to-estimate - Convert OCR results to an estimate
router.post('/to-estimate', async (req, res) => {
  try {
    const { ocrData, contactName, contactEmail } = req.body;

    // Try to match system dimensions to catalog
    let systemCode = 'OPG2900'; // default
    if (ocrData.systems?.[0]?.dimensions) {
      const dim = ocrData.systems[0].dimensions;
      const systems = await prisma.systemType.findMany({ where: { isActive: true } });
      const parseInches = (s: string): number => {
        const str = s.replace(/"/g, '').trim();
        const parts = str.split(/\s+/);
        if (parts.length === 2) {
          const [n, d] = parts[1].split('/').map(Number);
          return Number(parts[0]) + (n / d);
        }
        return Number(str) || 0;
      };
      const tw = parseInches(dim.width || '2.5');
      const td = parseInches(dim.depth || '7');
      let best = systems[0];
      let bestDist = 999;
      for (const sys of systems) {
        const d = Math.abs(parseInches(sys.width) - tw) + Math.abs(parseInches(sys.depth) - td);
        if (d < bestDist) { bestDist = d; best = sys; }
      }
      if (best) systemCode = best.code;
    }

    // Build detail quantities from assemblies
    const detailQuantities: Record<string, number> = { HEAD: 0, HORIZONTAL: 0, SILL: 0, VERTICAL: 0, JAMB: 0 };
    for (const assy of ocrData.assemblies || []) {
      const type = assy.type?.toLowerCase();
      if (type?.includes('head')) detailQuantities.HEAD = assy.quantity || 0;
      else if (type?.includes('sill')) detailQuantities.SILL = assy.quantity || 0;
      else if (type?.includes('horiz')) detailQuantities.HORIZONTAL = assy.quantity || 0;
      else if (type?.includes('jamb')) detailQuantities.JAMB = assy.quantity || 0;
      else if (type?.includes('vert') || type?.includes('mullion')) detailQuantities.VERTICAL = assy.quantity || 0;
    }

    // Get system parts
    const system = await prisma.systemType.findUnique({
      where: { code: systemCode },
      include: { details: { include: { parts: { where: { isActive: true } } } } },
    });

    const catalogItems = await prisma.catalogItem.findMany({ where: { isActive: true } });
    const catalogPriceMap = new Map(catalogItems.map(ci => [ci.itemNumber, Number(ci.listPrice)]));

    const lineItems: any[] = [];
    let lineNum = 1;

    if (system) {
      for (const detail of system.details) {
        const qty = detailQuantities[detail.detailType] || 0;
        if (qty <= 0) continue;
        for (const part of detail.parts) {
          const price = part.unitPrice ? Number(part.unitPrice) : catalogPriceMap.get(part.partNumber) || 0;
          lineItems.push({
            lineNumber: lineNum++,
            itemNumber: part.partNumber,
            description: `${part.partDescription} - ${system.name} ${detail.detailType}`,
            quantity: qty, unit: 'SL', unitPrice: price,
            totalPrice: qty * price, sortOrder: lineNum - 2,
          });
        }
      }
    }

    // Add hardware from OCR
    const hardwareMap: Record<string, string> = {
      anchors: 'LCW2550.7', shear_blocks: 'OPGUCH25.3', gaskets: 'OPG1985',
      end_dams: 'OPG1983', setting_blocks: 'SB581184', anti_walk: 'AWB31612E',
      screws: 'OPG2087HS', closure_plates: 'OPG025VC', mid_span_clips: 'TG203CLX',
    };
    for (const hw of ocrData.hardware || []) {
      const itemNum = hardwareMap[hw.type] || hw.type;
      const catalogItem = catalogItems.find(ci => ci.itemNumber === itemNum);
      if (catalogItem && hw.quantity > 0) {
        lineItems.push({
          lineNumber: lineNum++,
          itemNumber: catalogItem.itemNumber,
          description: catalogItem.description,
          quantity: hw.quantity,
          unit: catalogItem.unit,
          unitPrice: Number(catalogItem.listPrice),
          totalPrice: hw.quantity * Number(catalogItem.listPrice),
          sortOrder: lineNum - 2,
        });
      }
    }

    // Calculate totals and create estimate
    const subtotal = lineItems.reduce((sum, li) => sum + li.totalPrice, 0);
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
        projectName: ocrData.job_name || 'OCR Upload Project',
        clientName: contactName || ocrData.job_name,
        clientEmail: contactEmail,
        discountPct, taxRate, subtotal, discount, netAmount, taxAmount, total,
        validUntil, tierBadge, xpEarned: 900,
        wizardData: ocrData,
        lineItems: {
          create: lineItems.map((li, i) => ({
            lineNumber: i + 1, itemNumber: li.itemNumber, description: li.description,
            quantity: li.quantity, unit: li.unit, unitPrice: li.unitPrice,
            totalPrice: li.totalPrice, sortOrder: i,
          })),
        },
      },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });

    res.json(estimate);
  } catch (error) {
    console.error('OCR to estimate error:', error);
    res.status(500).json({ error: 'Failed to create estimate from OCR' });
  }
});

export default router;
