import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { seedSystems } from './seedSystems';

const prisma = new PrismaClient();

async function main() {
  // Seed Users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const estimatorPassword = await bcrypt.hash('estimator123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@amglazing.com' },
    update: {},
    create: {
      email: 'admin@amglazing.com',
      password: adminPassword,
      name: 'AM Glazing Admin',
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'estimator@amglazing.com' },
    update: {},
    create: {
      email: 'estimator@amglazing.com',
      password: estimatorPassword,
      name: 'AM Glazing Estimator',
      role: 'ESTIMATOR',
    },
  });

  // Seed Catalog Items - 31 Arcadia items
  const catalogItems = [
    // CURTAIN WALL
    { itemNumber: 'OPG2910', description: 'VERTICAL MULLION OPG2900 SERIES - MILL FINISH', unit: 'SL', listPrice: 695.82, category: 'Curtain Wall' },
    { itemNumber: 'OPG2900', description: 'T-500 2-1/2" X 7# HORIZONTAL - MILL FINISH', unit: 'SL', listPrice: 700.36, category: 'Curtain Wall' },
    { itemNumber: 'OPG2978', description: '2.5"X7" T-500 HEAD/SILL 1" GLAZING - MILL FINISH', unit: 'SL', listPrice: 433.72, category: 'Curtain Wall' },
    { itemNumber: 'OPG2979', description: 'T500 2.5" PERIMETER PRESSURE PLATE - MILL FINISH', unit: 'SL', listPrice: 153.20, category: 'Curtain Wall' },
    { itemNumber: 'OPG2912', description: 'T-500 2-1/2" X 7" - 1" FACE SNAP - MILL FINISH', unit: 'SL', listPrice: 75.00, category: 'Curtain Wall' },
    { itemNumber: 'OPG2902', description: 'T-500 PRESSURE PLATE-SMOOTH FACE - MILL FINISH', unit: 'SL', listPrice: 117.44, category: 'Curtain Wall' },
    { itemNumber: 'OPG1901', description: 'T-500 SYSTEMS HORIZONTAL FILLER - MILL FINISH', unit: 'SL', listPrice: 137.72, category: 'Curtain Wall' },
    { itemNumber: 'OPG1902', description: 'T-500 SYSTEMS PRESSURE PLATE - MILL FINISH', unit: 'SL', listPrice: 107.83, category: 'Curtain Wall' },
    { itemNumber: 'OPG1913', description: 'T-500 SYSTEMS POCKET FILLER - MILL FINISH', unit: 'SL', listPrice: 58.72, category: 'Curtain Wall' },
    { itemNumber: 'OPG2905', description: 'PRESS PLATE FOR EXT FACE CAP 2-1/2" - MILL FINISH', unit: 'SL', listPrice: 131.32, category: 'Curtain Wall' },
    // THERMAL
    { itemNumber: 'TH443PD', description: '2 X 4.5 CENTER THERMAL HEAD CAN - MILL FINISH', unit: 'SL', listPrice: 437.33, category: 'Thermal' },
    { itemNumber: 'TH432PD', description: '2 X 4.5 CENTER THERMAL SILL CAN - MILL FINISH', unit: 'SL', listPrice: 392.75, category: 'Thermal' },
    { itemNumber: 'TG523PD', description: '2X4.5 CENTER THERMAL HEAD CAN FILLER - MILL FINISH', unit: 'SL', listPrice: 324.96, category: 'Thermal' },
    { itemNumber: 'TG426PD', description: '2X4.5 CENTER THERMAL SILL CAN FILL - MILL FINISH', unit: 'SL', listPrice: 306.54, category: 'Thermal' },
    { itemNumber: 'TG202PD', description: '2X4.5 CENTER THERMAL WALL JAMB - MILL FINISH', unit: 'SL', listPrice: 445.60, category: 'Thermal' },
    { itemNumber: 'TG215PD', description: '2X4.5 CENTER THERMAL INTER VERT - MILL FINISH', unit: 'SL', listPrice: 554.71, category: 'Thermal' },
    { itemNumber: 'TG203PD', description: '2X4.5 CENTER THERMAL HORIZONTAL - MILL FINISH', unit: 'SL', listPrice: 398.36, category: 'Thermal' },
    { itemNumber: 'TG210PD', description: '2 X 4.5 CENTER THERMAL REGLET - MILL FINISH', unit: 'SL', listPrice: 266.77, category: 'Thermal' },
    { itemNumber: 'TG213ST', description: '2 X 4-1/2 CG THERMAL SILL/HORZ STOP - MILL FINISH', unit: 'SL', listPrice: 83.54, category: 'Thermal' },
    { itemNumber: 'TG200', description: '2X4.5 CENTER THERMAL FLAT FILLER - MILL FINISH', unit: 'SL', listPrice: 103.29, category: 'Thermal' },
    { itemNumber: 'TG611', description: 'POCKET FILLER 1" CG - MILL FINISH', unit: 'SL', listPrice: 43.51, category: 'Thermal' },
    { itemNumber: 'TG203CLX', description: 'HORIZ CLIP', unit: 'ea', listPrice: 2.32, category: 'Thermal' },
    // ACCESSORIES
    { itemNumber: 'SB581184', description: '5/8" X 1-1/8" X4" SETTING BLOCKS 50PCS/BA', unit: 'ea', listPrice: 351.00, category: 'Accessories' },
    { itemNumber: 'LCW2550.7', description: 'T ANCHOR 4-5/8"', unit: 'ea', listPrice: 23.06, category: 'Accessories' },
    { itemNumber: 'OPGUCH25.3', description: 'SHEAR BLOCK FOR 2.5 4.2"', unit: 'ea', listPrice: 6.48, category: 'Accessories' },
    { itemNumber: 'OPG1985', description: 'Gasket - OPG Systems 400ft/roll', unit: 'ft', listPrice: 1.03, category: 'Accessories' },
    { itemNumber: 'VTLTG', description: 'Gasket Top Load Glz 1" Glass 500ft/roll', unit: 'ft', listPrice: 0.97, category: 'Accessories' },
    { itemNumber: 'OPG1983', description: 'End Dam (Joint Plug) 1In Glazing', unit: 'ea', listPrice: 1.08, category: 'Accessories' },
    { itemNumber: 'OPG025VC', description: '2-1/4" Vertical Closure 1/4" Infill', unit: 'ea', listPrice: 2.70, category: 'Accessories' },
    { itemNumber: 'AWB31612E', description: 'EPDM ANTI-WALK W 3/16X1/2 50PC', unit: 'ea', listPrice: 70.20, category: 'Accessories' },
    // HARDWARE
    { itemNumber: 'OPG2087HS', description: '12X7/8In HWH SMS SS 18-8 #10HD', unit: 'ea', listPrice: 0.33, category: 'Hardware' },
  ];

  for (const item of catalogItems) {
    await prisma.catalogItem.upsert({
      where: { itemNumber: item.itemNumber },
      update: { ...item },
      create: { ...item },
    });
  }

  // Seed sample estimates
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

  const estimates = [
    {
      mcqReference: 'MCQ-2025-0042',
      projectName: 'Studio City Gym',
      clientName: 'AM Glazing',
      clientEmail: 'quotes@amglazing.com',
      status: 'SENT' as const,
      subtotal: 351344.23,
      discountPct: 38,
      discount: 133510.81,
      netAmount: 217833.42,
      taxRate: 10.5,
      taxAmount: 22872.51,
      total: 240705.93,
      validUntil: thirtyDaysFromNow,
      xpEarned: 700,
      tierBadge: 'ELITE',
    },
    {
      mcqReference: 'MCQ-2025-0041',
      projectName: 'Westlake Tower',
      clientName: 'Pacific Glass',
      clientEmail: 'info@pacificglass.com',
      status: 'ACCEPTED' as const,
      subtotal: 458580.65,
      discountPct: 38,
      discount: 174260.65,
      netAmount: 284320.00,
      taxRate: 10.5,
      taxAmount: 29853.60,
      total: 314173.60,
      validUntil: thirtyDaysFromNow,
      xpEarned: 700,
      tierBadge: 'ELITE',
    },
    {
      mcqReference: 'MCQ-2025-0040',
      projectName: 'Century Park Hotel',
      clientName: 'SoCal Glazing',
      clientEmail: 'bids@socalglazing.com',
      status: 'DRAFT' as const,
      subtotal: 150709.68,
      discountPct: 38,
      discount: 57269.68,
      netAmount: 93440.00,
      taxRate: 10.5,
      taxAmount: 9811.20,
      total: 103251.20,
      validUntil: thirtyDaysFromNow,
      xpEarned: 700,
      tierBadge: 'PRO',
    },
    {
      mcqReference: 'MCQ-2025-0039',
      projectName: 'LAX Terminal C',
      clientName: 'Western CW',
      clientEmail: 'projects@westerncw.com',
      status: 'ACCEPTED' as const,
      subtotal: 827096.77,
      discountPct: 38,
      discount: 314296.77,
      netAmount: 512800.00,
      taxRate: 10.5,
      taxAmount: 53844.00,
      total: 566644.00,
      validUntil: thirtyDaysFromNow,
      xpEarned: 700,
      tierBadge: 'ELITE',
    },
    {
      mcqReference: 'MCQ-2025-0038',
      projectName: 'Glendale Civic',
      clientName: 'AM Glazing',
      clientEmail: 'quotes@amglazing.com',
      status: 'REJECTED' as const,
      subtotal: 287903.23,
      discountPct: 38,
      discount: 109403.23,
      netAmount: 178500.00,
      taxRate: 10.5,
      taxAmount: 18742.50,
      total: 197242.50,
      validUntil: thirtyDaysFromNow,
      xpEarned: 700,
      tierBadge: 'ELITE',
    },
  ];

  for (const est of estimates) {
    await prisma.estimate.upsert({
      where: { mcqReference: est.mcqReference },
      update: {},
      create: est,
    });
  }

  // Seed glazing systems
  await seedSystems();

  console.log('✅ Seed data loaded: 2 users, 31 catalog items, 5 estimates, 14 systems');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
