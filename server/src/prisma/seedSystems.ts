import prisma from '../lib/prisma';

interface SystemData {
  code: string;
  name: string;
  width: string;
  depth: string;
  details: {
    type: 'HEAD' | 'HORIZONTAL' | 'SILL' | 'VERTICAL' | 'JAMB';
    parts: { desc: string; partNum: string }[];
  }[];
}

const systems: SystemData[] = [
  {
    code: 'OPG-SPDRL', name: 'Spandrel Series', width: '2 1/4"', depth: '2-11/16"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG-SPDRL' }, { desc: 'FILLER', partNum: 'P125' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG-SPDRL' }, { desc: 'FILLER', partNum: 'P125' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG-SPDRL' }, { desc: 'FILLER', partNum: 'P125' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG-SPDRL' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG-SPDRL' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
    ],
  },
  {
    code: 'OPG5000', name: 'T-500 Narrow', width: '2 1/4"', depth: '4 3/4"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG5078' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1879' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG5078' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG5078' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1879' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG5010' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG5010' }, { desc: 'PRESSURE BAR', partNum: 'OPG1879' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
    ],
  },
  {
    code: 'OPG1500', name: 'T-500 Mid', width: '2 1/4"', depth: '5 1/2"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG1578' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG1500' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG1578' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG1510' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG1510' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
    ],
  },
  {
    code: 'OPG6000', name: 'T-600 Series', width: '2 1/4"', depth: '6"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG6049' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG6049' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG6049' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG6010' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG6010' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
    ],
  },
  {
    code: 'OPG1900', name: 'T-500 Standard', width: '2 1/4"', depth: '7"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG1978' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG1978' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG1978' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG1910' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG1910' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
    ],
  },
  {
    code: 'OPG3000', name: 'T-300 Wide', width: '2 1/4"', depth: '10"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG3078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG3078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG3078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG3011' }, { desc: 'PRESSURE BAR', partNum: 'OPG1902' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG3011' }, { desc: 'PRESSURE BAR', partNum: 'OPG1979' }, { desc: 'FACE CAP', partNum: 'OPG1912' }] },
    ],
  },
  {
    code: 'OPG25600', name: 'T-600 Enhanced', width: '2 1/2"', depth: '6"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG25600' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG25600' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG2902' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG25600' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG25610' }, { desc: 'PRESSURE BAR', partNum: 'OPG2902' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG25610' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
    ],
  },
  {
    code: 'OPG2900', name: 'T-500 Series', width: '2 1/2"', depth: '7"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG2978' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG2900' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG2902' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG2978' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG2910' }, { desc: 'PRESSURE BAR', partNum: 'OPG2902' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG2910' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
    ],
  },
  {
    code: 'OPG23011', name: 'T-300 Enhanced', width: '2 1/2"', depth: '10"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG23078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG23078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG2902' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG23078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG23011' }, { desc: 'PRESSURE BAR', partNum: 'OPG2902' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG23011' }, { desc: 'PRESSURE BAR', partNum: 'OPG2979' }, { desc: 'FACE CAP', partNum: 'OPG2917' }] },
    ],
  },
  {
    code: 'OPG3005', name: 'T-300 Narrow 3"', width: '3"', depth: '5 1/2"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG3878' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG3878' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG3002' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG3878' }, { desc: 'FILLER', partNum: 'OPG5001' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG3510' }, { desc: 'PRESSURE BAR', partNum: 'OPG3002' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG3510' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
    ],
  },
  {
    code: 'OPG3007', name: 'T-300 Standard 3"', width: '3"', depth: '7"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG31900' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG31902' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG3002' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG31900' }, { desc: 'FILLER', partNum: 'OPG1901' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG31910' }, { desc: 'PRESSURE BAR', partNum: 'OPG3002' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG31910' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
    ],
  },
  {
    code: 'OPG3010', name: 'T-300 Wide 3"', width: '3"', depth: '10"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG30783' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG30783' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG3002' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG30783' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG30103' }, { desc: 'PRESSURE BAR', partNum: 'OPG3002' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG30103' }, { desc: 'PRESSURE BAR', partNum: 'OPG3079' }, { desc: 'FACE CAP', partNum: 'OPG3012' }] },
    ],
  },
  {
    code: 'OPG4006', name: 'T-400 Series 4"', width: '4"', depth: '6"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG6400' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }, { desc: 'POCKET FILLER', partNum: 'OPG1913' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG6400' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG6400' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }, { desc: 'POCKET FILLER', partNum: 'OPG1913' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG6400' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG6400' }, { desc: 'FILLER', partNum: 'OPG6001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }, { desc: 'POCKET FILLER', partNum: 'OPG1913' }] },
    ],
  },
  {
    code: 'OPG4010', name: 'T-400 Wide 4"', width: '4"', depth: '10"',
    details: [
      { type: 'HEAD', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG43078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }, { desc: 'POCKET FILLER', partNum: 'OPG1913' }] },
      { type: 'HORIZONTAL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG43078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }] },
      { type: 'SILL', parts: [{ desc: 'HORIZONTAL', partNum: 'OPG43078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }, { desc: 'POCKET FILLER', partNum: 'OPG1913' }] },
      { type: 'VERTICAL', parts: [{ desc: 'VERTICAL', partNum: 'OPG43078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }] },
      { type: 'JAMB', parts: [{ desc: 'JAMB', partNum: 'OPG43078' }, { desc: 'FILLER', partNum: 'OPG3001' }, { desc: 'PRESSURE BAR', partNum: 'OPG4602' }, { desc: 'FACE CAP', partNum: 'OPG4612' }, { desc: 'POCKET FILLER', partNum: 'OPG1913' }] },
    ],
  },
];

export async function seedSystems() {
  // Load existing catalog items for price lookup
  const catalogItems = await prisma.catalogItem.findMany();
  const priceMap = new Map(catalogItems.map(ci => [ci.itemNumber, Number(ci.listPrice)]));

  for (const sys of systems) {
    // Delete existing system data if re-running (cascade deletes details and parts)
    const existing = await prisma.systemType.findUnique({ where: { code: sys.code } });
    if (existing) {
      await prisma.systemType.delete({ where: { code: sys.code } });
    }

    await prisma.systemType.create({
      data: {
        code: sys.code,
        name: sys.name,
        width: sys.width,
        depth: sys.depth,
        category: 'Curtain Wall',
        description: `${sys.name} - ${sys.width} x ${sys.depth} Curtain Wall System`,
        details: {
          create: sys.details.map(detail => ({
            detailType: detail.type,
            parts: {
              create: detail.parts.map(part => ({
                partDescription: part.desc,
                partNumber: part.partNum,
                stockLength: "24'",
                unitPrice: priceMap.get(part.partNum) || null,
              })),
            },
          })),
        },
      },
    });
  }

  const totalParts = systems.reduce(
    (sum, s) => sum + s.details.reduce((ds, d) => ds + d.parts.length, 0),
    0,
  );
  console.log(`Seeded ${systems.length} systems with ${totalParts} total parts`);
}
