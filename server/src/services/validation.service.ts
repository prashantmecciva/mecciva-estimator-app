import Anthropic from '@anthropic-ai/sdk';
import prisma from '../lib/prisma';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface ValidationResult {
  completeness: {
    score: number;
    missing: string[];
    suggestions: string[];
  };
  quantityRatios: {
    status: 'OK' | 'WARNING';
    checks: { label: string; value: string; status: 'normal' | 'warning' | 'error' }[];
  };
  priceAlerts: {
    status: 'OK' | 'WARNING';
    alerts: string[];
  };
  specCompliance: {
    status: 'OK' | 'WARNING';
    checks: { label: string; passed: boolean }[];
  };
}

export async function validateEstimate(estimateId: string): Promise<ValidationResult> {
  const estimate = await prisma.estimate.findUnique({
    where: { id: estimateId },
    include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!estimate) throw new Error('Estimate not found');

  const catalogItems = await prisma.catalogItem.findMany({ where: { isActive: true } });

  // Build context for Claude
  const lineItemsSummary = estimate.lineItems.map(li =>
    `${li.itemNumber} | ${li.description} | qty: ${li.quantity} ${li.unit} | $${li.unitPrice}/unit | total: $${li.totalPrice}`
  ).join('\n');

  const catalogSummary = catalogItems.map(ci =>
    `${ci.itemNumber} | ${ci.description} | ${ci.unit} | $${ci.listPrice} | ${ci.category}`
  ).join('\n');

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: `You are a glazing industry expert validating an estimate. Return ONLY valid JSON matching the ValidationResult interface. No markdown, no explanation.

Available catalog items:
${catalogSummary}

Validation rules:
1. COMPLETENESS: For curtain wall, check: vertical mullions (OPG2910), horizontals (OPG2900), head/sill (OPG2978), pressure plates (OPG2979), face snaps (OPG2912), fillers, pocket fillers. For thermal: TH/TG items. For accessories: anchors, shear blocks, gaskets, end dams, screws.
2. QUANTITY RATIOS: Verticals should be ~4-6x horizontals. Anchors ~1 per mullion. Shear blocks ~5 per mullion. Screws ~30 per mullion.
3. PRICE ALERTS: Flag items >$50k total or >40% of subtotal.
4. SPEC COMPLIANCE: T-500 series for STC-31, thermal items if thermal break needed, 6061-T6 alloy.`,
      messages: [{
        role: 'user',
        content: `Validate this estimate:
Project: ${estimate.projectName}
Subtotal: $${estimate.subtotal}
Discount: ${estimate.discountPct}%
Total: $${estimate.total}

Line Items:
${lineItemsSummary}

Return JSON with: completeness (score 0-100, missing items, suggestions), quantityRatios (status, checks array), priceAlerts (status, alerts array), specCompliance (status, checks array with passed boolean).`,
      }],
    });

    const content = message.content[0];
    if (content.type !== 'text') throw new Error('Unexpected response');

    let jsonStr = content.text.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    }

    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('AI validation error:', error);
    // Fallback to basic validation
    return performBasicValidation(estimate);
  }
}

function performBasicValidation(estimate: any): ValidationResult {
  const items = estimate.lineItems || [];
  const itemNumbers = items.map((li: any) => li.itemNumber);

  // Completeness check
  const requiredCW = ['OPG2910', 'OPG2900', 'OPG2978', 'OPG2979', 'OPG2912'];
  const missing = requiredCW.filter(n => !itemNumbers.includes(n));
  const completeness = {
    score: Math.round(((requiredCW.length - missing.length) / requiredCW.length) * 100),
    missing: missing.map(n => `Missing: ${n}`),
    suggestions: missing.length > 0 ? ['Consider adding missing curtain wall components'] : [],
  };

  // Quantity ratios
  const verticals = items.find((i: any) => i.itemNumber === 'OPG2910');
  const horizontals = items.find((i: any) => i.itemNumber === 'OPG2900');
  const vQty = verticals ? Number(verticals.quantity) : 0;
  const hQty = horizontals ? Number(horizontals.quantity) : 0;
  const ratio = hQty > 0 ? (vQty / hQty).toFixed(1) : 'N/A';

  const quantityRatios = {
    status: 'OK' as const,
    checks: [
      { label: 'Mullion-to-horizontal ratio', value: `${ratio}x`, status: 'normal' as const },
    ],
  };

  // Price alerts
  const priceAlerts: { status: 'OK' | 'WARNING'; alerts: string[] } = { status: 'OK', alerts: [] };
  const subtotal = Number(estimate.subtotal);
  items.forEach((item: any) => {
    const total = Number(item.totalPrice);
    if (total > 50000) priceAlerts.alerts.push(`${item.itemNumber}: $${total.toLocaleString()} (high value)`);
    if (subtotal > 0 && total / subtotal > 0.4) priceAlerts.alerts.push(`${item.itemNumber}: ${((total/subtotal)*100).toFixed(0)}% of subtotal`);
  });
  if (priceAlerts.alerts.length > 0) priceAlerts.status = 'WARNING';

  // Spec compliance
  const specCompliance = {
    status: 'OK' as const,
    checks: [
      { label: 'T-500 series for STC-31', passed: itemNumbers.some((n: string) => n.startsWith('OPG29') || n.startsWith('OPG19')) },
      { label: 'Thermal components present', passed: itemNumbers.some((n: string) => n.startsWith('TH') || n.startsWith('TG')) },
    ],
  };

  return { completeness, quantityRatios, priceAlerts, specCompliance };
}

export async function validateWizardQuantities(data: {
  systemTypes: string[];
  quantities: Record<string, number>;
  accessories: Record<string, number>;
}) {
  const warnings: { field: string; message: string; severity: 'warning' | 'error' }[] = [];

  for (const [key, qty] of Object.entries(data.quantities)) {
    if (qty < 0) warnings.push({ field: key, message: 'Quantity cannot be negative', severity: 'error' });
    if (qty > 500 && !key.includes('gaskets') && !key.includes('screws'))
      warnings.push({ field: key, message: `Unusually high quantity (${qty}). Please verify.`, severity: 'warning' });
  }

  for (const [key, qty] of Object.entries(data.accessories)) {
    if (qty < 0) warnings.push({ field: key, message: 'Quantity cannot be negative', severity: 'error' });
    if (qty > 10000) warnings.push({ field: key, message: `Very high accessory quantity (${qty}). Please verify.`, severity: 'warning' });
  }

  // Ratio checks
  const vMullions = data.quantities.verticalMullions || 0;
  const horizontals = data.quantities.horizontals || 0;
  if (vMullions > 0 && horizontals > 0) {
    const ratio = vMullions / horizontals;
    if (ratio < 2 || ratio > 10) {
      warnings.push({ field: 'verticalMullions', message: `Mullion-to-horizontal ratio (${ratio.toFixed(1)}x) seems unusual. Typical is 4-6x.`, severity: 'warning' });
    }
  }

  return { valid: !warnings.some(w => w.severity === 'error'), warnings };
}
