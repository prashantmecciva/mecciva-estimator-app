import Anthropic from '@anthropic-ai/sdk';
import prisma from '../lib/prisma';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface WizardData {
  projectName: string;
  systemTypes: string[];
  finishType: string;
  customColor?: string;
  thermalBreak: boolean;
  quantities: Record<string, number>;
  accessories: Record<string, number>;
}

export async function generateQuoteWithAI(data: WizardData) {
  const catalogItems = await prisma.catalogItem.findMany({ where: { isActive: true } });
  const catalogList = catalogItems.map(item =>
    `${item.itemNumber} | ${item.description} | ${item.unit} | $${item.listPrice}`
  ).join('\n');

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: `You are Mecciva Estimator AI. Given project requirements and quantities, map each to the correct Arcadia catalog item from the database. Return ONLY a valid JSON array of line items.

Available catalog items:
${catalogList}

Rules:
- Apply +10% waste factor for vertical mullions
- Apply +5% waste factor for horizontals
- Exact count for accessories
- Sort by category then descending total value
- Each item must have: itemNumber, description, quantity, unit, unitPrice, totalPrice`,
    messages: [{
      role: 'user',
      content: `Generate a glazing quotation for:
Project: ${data.projectName}
Systems: ${data.systemTypes.join(', ')}
Finish: ${data.finishType}${data.customColor ? ` (${data.customColor})` : ''}
Thermal Break: ${data.thermalBreak ? 'Yes' : 'No'}

Quantities provided:
${Object.entries(data.quantities).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

Accessories:
${Object.entries(data.accessories).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

Return ONLY a JSON array with the line items. No other text.`,
    }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  // Parse JSON from response, handling potential markdown code blocks
  let jsonStr = content.text.trim();
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
  }

  const items = JSON.parse(jsonStr);
  return items.map((item: any) => ({
    itemNumber: item.itemNumber,
    description: item.description,
    quantity: Number(item.quantity),
    unit: item.unit,
    unitPrice: Number(item.unitPrice),
    totalPrice: Number(item.quantity) * Number(item.unitPrice),
  }));
}
