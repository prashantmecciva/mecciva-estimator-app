import ExcelJS from 'exceljs';

// Color constants
const NAVY = 'FF0B1628';
const TEAL = 'FF00D4FF';
const AMBER = 'FFFF9500';
const WHITE = 'FFFFFFFF';
const LGRAY = 'FFA8BCCC';
const RED = 'FFFF3D5A';
const LIGHT_BLUE = 'FFEEF6FB';
const GREEN = 'FF00D46A';

function navyFill(): ExcelJS.Fill { return { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } }; }
function lightBlueFill(): ExcelJS.Fill { return { type: 'pattern', pattern: 'solid', fgColor: { argb: LIGHT_BLUE } }; }

export async function generateExcel(estimate: any): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Mecciva Estimator';
  workbook.created = new Date();

  // ═══════════════ Sheet 1: Quote Summary ═══════════════
  const summary = workbook.addWorksheet('Quote Summary', {
    properties: { tabColor: { argb: TEAL.replace('FF', '') } },
    pageSetup: { orientation: 'portrait', paperSize: 1, fitToPage: true },
  });
  summary.columns = [
    { width: 20 }, { width: 25 }, { width: 5 }, { width: 20 }, { width: 25 },
  ];

  // Header
  summary.mergeCells('A1:E1');
  const titleCell = summary.getCell('A1');
  titleCell.value = 'Mecciva Estimator — Sales Quotation';
  titleCell.font = { color: { argb: TEAL }, bold: true, size: 18, name: 'Calibri' };
  titleCell.fill = navyFill();
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  summary.getRow(1).height = 45;

  summary.mergeCells('A2:E2');
  const tagline = summary.getCell('A2');
  tagline.value = 'Build Smarter. Quote Faster. Win More.';
  tagline.font = { color: { argb: LGRAY }, italic: true, size: 10, name: 'Calibri' };
  tagline.fill = navyFill();
  tagline.alignment = { horizontal: 'center' };

  summary.addRow([]);

  // Quote info box
  const infoData = [
    ['Quote Reference:', estimate.mcqReference, '', 'Project:', estimate.projectName],
    ['Date:', new Date(estimate.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), '', 'Client:', estimate.clientName || 'N/A'],
    ['Valid Until:', new Date(estimate.validUntil).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), '', 'Status:', estimate.status],
    ['Payment:', '50% Down, 50% Before Ship', '', 'Warehouse:', 'AAE'],
    ['Sales:', 'AM Glazing Contractors', '', 'Tier:', estimate.tierBadge || 'N/A'],
  ];
  infoData.forEach((row) => {
    const r = summary.addRow(row);
    r.eachCell((cell, colNum) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF132040' } };
      if (colNum === 1 || colNum === 4) {
        cell.font = { color: { argb: LGRAY }, size: 10, name: 'Calibri' };
      } else {
        cell.font = { color: { argb: WHITE }, bold: true, size: 11, name: 'Calibri' };
      }
    });
  });

  summary.addRow([]);
  summary.addRow([]);

  // Message block
  const msgHeader = summary.addRow(['Message:']);
  msgHeader.getCell(1).font = { color: { argb: TEAL }, bold: true, size: 12, name: 'Calibri' };
  const messages = [
    `JOB: ${estimate.projectName}`,
    `Customer: ${estimate.clientName || 'AM GLAZING'}`,
    `Attn: ${estimate.clientEmail || 'N/A'}`,
    '****************************',
    'QUOTE IS VALID FOR 30 DAYS.',
    'THIS QUOTATION IS OUR OFFER TO SUPPLY THE LISTED ITEMS AT THE PRICES SHOWN.',
  ];
  messages.forEach(msg => {
    const r = summary.addRow([msg]);
    r.getCell(1).font = { color: { argb: WHITE }, size: 10, name: 'Calibri' };
  });

  summary.addRow([]);

  // Totals section
  const totalsHeader = summary.addRow(['Financial Summary']);
  totalsHeader.getCell(1).font = { color: { argb: TEAL }, bold: true, size: 14, name: 'Calibri' };
  summary.addRow([]);

  const financials = [
    ['Sales Subtotal:', '', '', '', Number(estimate.subtotal)],
    [`Trade Discount (${estimate.discountPct}%):`, '', '', '', -Number(estimate.discount)],
    ['Net Amount:', '', '', '', Number(estimate.netAmount)],
    [`Sales Tax (${estimate.taxRate}%):`, '', '', '', Number(estimate.taxAmount)],
    ['TOTAL:', '', '', '', Number(estimate.total)],
  ];
  financials.forEach((data, i) => {
    const row = summary.addRow(data);
    const isTotal = i === financials.length - 1;
    const isDiscount = i === 1;
    row.getCell(1).font = { color: { argb: WHITE }, bold: isTotal, size: isTotal ? 14 : 11, name: 'Calibri' };
    row.getCell(5).font = {
      color: { argb: isDiscount ? RED : isTotal ? TEAL : WHITE },
      bold: true,
      size: isTotal ? 14 : 11,
      name: 'Calibri',
    };
    row.getCell(5).numFmt = '$#,##0.00';
    row.getCell(5).alignment = { horizontal: 'right' };
    if (isTotal) {
      row.getCell(1).border = { top: { style: 'double', color: { argb: TEAL } } };
      row.getCell(5).border = { top: { style: 'double', color: { argb: TEAL } } };
    }
  });

  // ═══════════════ Sheet 2: Line Items ═══════════════
  const items = workbook.addWorksheet('Line Items', {
    properties: { tabColor: { argb: AMBER.replace('FF', '') } },
    pageSetup: { orientation: 'landscape', paperSize: 1, fitToPage: true },
  });
  items.columns = [
    { header: '', width: 10 },  // Line #
    { header: '', width: 16 },  // Item Number
    { header: '', width: 50 },  // Description
    { header: '', width: 10 },  // Qty
    { header: '', width: 8 },   // Unit
    { header: '', width: 14 },  // Unit Price
    { header: '', width: 16 },  // Amount
  ];

  // Items header
  const itemsTitle = items.addRow(['', '', `Line Items — ${estimate.mcqReference}`]);
  items.mergeCells('C1:G1');
  itemsTitle.getCell(3).font = { color: { argb: TEAL }, bold: true, size: 14, name: 'Calibri' };
  itemsTitle.getCell(3).fill = navyFill();
  items.addRow([]);

  // Table header
  const headerRow = items.addRow(['Line Num', 'Item Number', 'Description', 'Qty', 'Unit', 'Unit Price', 'Amount']);
  headerRow.eachCell((cell) => {
    cell.fill = navyFill();
    cell.font = { color: { argb: TEAL }, bold: true, size: 11, name: 'Calibri' };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = { bottom: { style: 'thin', color: { argb: TEAL } } };
  });
  headerRow.height = 28;

  // Line items
  (estimate.lineItems || []).forEach((item: any, i: number) => {
    const isSL = item.unit === 'SL';
    const desc = isSL
      ? `${item.description}\nQuantity: ${Number(item.quantity)}  Size: 2401  Color: 00`
      : item.description;

    const row = items.addRow([
      `${(i + 1).toFixed(4)}`,
      item.itemNumber,
      desc,
      Number(item.quantity),
      item.unit,
      Number(item.unitPrice),
      Number(item.totalPrice),
    ]);

    const fill = i % 2 === 0 ? { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: WHITE } } : lightBlueFill();
    row.eachCell((cell, colNum) => {
      cell.fill = fill;
      if (colNum === 1) {
        cell.font = { size: 10, name: 'Calibri' };
        cell.alignment = { horizontal: 'center' };
      } else if (colNum === 2) {
        cell.font = { color: { argb: AMBER }, bold: true, size: 10, name: 'Consolas' };
      } else if (colNum === 3) {
        cell.font = { size: 10, name: 'Calibri' };
        cell.alignment = { wrapText: true };
      } else if (colNum === 4) {
        cell.numFmt = '#,##0.00';
        cell.alignment = { horizontal: 'right' };
      } else if (colNum === 6) {
        cell.numFmt = '$#,##0.0000';
        cell.alignment = { horizontal: 'right' };
      } else if (colNum === 7) {
        cell.numFmt = '$#,##0.00';
        cell.alignment = { horizontal: 'right' };
        cell.font = { bold: true, size: 10, name: 'Calibri' };
      }
    });
    if (isSL) row.height = 36;
  });

  items.addRow([]);

  // Totals row
  const totalsData = [
    ['', '', 'Sales Subtotal', '', '', '', Number(estimate.subtotal)],
    ['', '', `Trade Discount (${estimate.discountPct}%)`, '', '', '', -Number(estimate.discount)],
    ['', '', 'Net Amount', '', '', '', Number(estimate.netAmount)],
    ['', '', `Sales Tax (${estimate.taxRate}%)`, '', '', '', Number(estimate.taxAmount)],
    ['', '', 'TOTAL', '', '', '', Number(estimate.total)],
  ];
  totalsData.forEach((data, i) => {
    const row = items.addRow(data);
    const isTotal = i === totalsData.length - 1;
    const isDiscount = i === 1;
    row.getCell(3).font = { bold: isTotal, size: isTotal ? 13 : 11, name: 'Calibri' };
    row.getCell(3).alignment = { horizontal: 'right' };
    row.getCell(7).font = {
      color: { argb: isDiscount ? RED : isTotal ? TEAL : '00000000' },
      bold: true,
      size: isTotal ? 13 : 11,
      name: 'Calibri',
    };
    row.getCell(7).numFmt = '$#,##0.00';
    row.getCell(7).alignment = { horizontal: 'right' };
    if (isTotal) {
      row.getCell(3).border = { top: { style: 'double', color: { argb: TEAL } } };
      row.getCell(7).border = { top: { style: 'double', color: { argb: TEAL } } };
    }
  });

  items.addRow([]);
  const footer = items.addRow(['', '', 'Generated by Mecciva Estimator · Powered by Mecciva Infotech']);
  items.mergeCells(`C${footer.number}:G${footer.number}`);
  footer.getCell(3).font = { color: { argb: LGRAY.replace('FF', '') }, italic: true, size: 9, name: 'Calibri' };
  footer.getCell(3).alignment = { horizontal: 'center' };

  // ═══════════════ Sheet 3: Terms & Conditions ═══════════════
  const terms = workbook.addWorksheet('Terms & Conditions', {
    properties: { tabColor: { argb: LGRAY.replace('FF', '') } },
  });
  terms.columns = [{ width: 80 }];

  const termsTitle = terms.addRow(['Terms & Conditions']);
  termsTitle.getCell(1).font = { color: { argb: TEAL }, bold: true, size: 16, name: 'Calibri' };
  termsTitle.getCell(1).fill = navyFill();
  termsTitle.height = 35;

  terms.addRow([]);

  const termsText = [
    'PAYMENT TERMS',
    '50% deposit due upon order placement.',
    '50% balance due before shipment.',
    '',
    'QUOTE VALIDITY',
    'This quotation is valid for 30 days from the date of issue.',
    'Prices are subject to change after the validity period.',
    '',
    'SALES TAX',
    'Sales tax is subject to change if the quote or delivery address changes.',
    'Tax rate applied: ' + estimate.taxRate + '%',
    '',
    'FREIGHT & DELIVERY',
    'Freight is excluded unless specifically noted in this quotation.',
    'Ship Via: Common Carrier',
    '',
    'GENERAL TERMS',
    'Unless otherwise mutually agreed to in writing, this order is subject to the',
    'Arcadia Terms of Sale as agreed to in the customer application.',
    '',
    'This quotation is our offer to supply the listed items at the prices shown.',
    'It is not a contract to sell and should be reviewed for completeness and accuracy.',
    '',
    'TRADE DISCOUNT',
    `A ${estimate.discountPct}% trade discount has been applied to all items in this quotation.`,
    '',
    '―――――――――――――――――――――――――――――――――――――',
    'Generated by Mecciva Estimator',
    'Powered by Mecciva Infotech',
    'Build Smarter. Quote Faster. Win More.',
  ];
  termsText.forEach(text => {
    const row = terms.addRow([text]);
    const isHeader = text === text.toUpperCase() && text.length > 2 && !text.startsWith('―');
    row.getCell(1).font = {
      bold: isHeader,
      size: isHeader ? 12 : 10,
      name: 'Calibri',
      color: { argb: isHeader ? TEAL.replace('FF', '') : '00000000' },
    };
  });

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

// ═══════════════ Catalog Template Generator ═══════════════
export async function generateCatalogTemplate(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Mecciva Estimator';

  // Sheet 1: Catalog Items
  const sheet = workbook.addWorksheet('Catalog Items');
  sheet.columns = [
    { header: 'item_number*', width: 16 },
    { header: 'description*', width: 45 },
    { header: 'unit*', width: 10 },
    { header: 'list_price*', width: 14 },
    { header: 'category*', width: 18 },
    { header: 'finish', width: 18 },
    { header: 'size_code', width: 12 },
    { header: 'notes', width: 25 },
  ];

  // Style header
  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell, colNum) => {
    cell.fill = navyFill();
    cell.font = { color: { argb: WHITE }, bold: true, size: 11, name: 'Calibri' };
    cell.alignment = { horizontal: 'center' };
    // Yellow bg for required columns
    if (colNum <= 5) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };
      cell.font = { bold: true, size: 11, name: 'Calibri' };
    }
  });
  headerRow.height = 28;

  // Example row
  sheet.addRow(['OPG2910', 'VERTICAL MULLION OPG2900 SERIES - MILL FINISH', 'SL', 695.82, 'Curtain Wall', 'MILL FINISH', '2401', '']);
  const exRow = sheet.getRow(2);
  exRow.eachCell(cell => {
    cell.font = { italic: true, color: { argb: 'FF666666' }, size: 10, name: 'Calibri' };
  });

  // Data validation for unit and category
  const unitValidation: ExcelJS.DataValidation = {
    type: 'list',
    allowBlank: false,
    formulae: ['"SL,ea,ft,roll,ba"'],
    showErrorMessage: true,
    errorTitle: 'Invalid Unit',
    error: 'Must be: SL, ea, ft, roll, or ba',
  };
  const categoryValidation: ExcelJS.DataValidation = {
    type: 'list',
    allowBlank: false,
    formulae: ['"Curtain Wall,Thermal,Storefront,Accessories,Hardware"'],
    showErrorMessage: true,
    errorTitle: 'Invalid Category',
    error: 'Must be: Curtain Wall, Thermal, Storefront, Accessories, or Hardware',
  };

  for (let i = 3; i <= 100; i++) {
    sheet.getCell(`C${i}`).dataValidation = unitValidation;
    sheet.getCell(`E${i}`).dataValidation = categoryValidation;
  }

  // Sheet 2: Instructions
  const instructions = workbook.addWorksheet('Instructions');
  instructions.columns = [{ width: 80 }];
  const instrTitle = instructions.addRow(['Mecciva Catalog Import — Instructions']);
  instrTitle.getCell(1).font = { color: { argb: TEAL.replace('FF', '') }, bold: true, size: 16, name: 'Calibri' };

  const instrText = [
    '',
    'HOW TO USE THIS TEMPLATE:',
    '',
    '1. Fill in the "Catalog Items" sheet with your product data',
    '2. Required fields (marked with *): item_number, description, unit, list_price, category',
    '3. item_number must be unique (e.g., OPG2910, TH443PD)',
    '4. unit must be one of: SL (stock length), ea (each), ft (foot), roll, ba (bag)',
    '5. category must be one of: Curtain Wall, Thermal, Storefront, Accessories, Hardware',
    '6. list_price must be a positive number with up to 2 decimal places',
    '7. Do not leave blank rows between data rows',
    '8. Maximum 500 items per import',
    '',
    'DUPLICATE HANDLING:',
    'If an item_number already exists in the catalog, you will be prompted to:',
    '- Skip the duplicate',
    '- Update the price only',
    '- Replace all fields',
    '',
    'The example row (row 2) is for reference only — it will be ignored during import.',
  ];
  instrText.forEach(text => {
    const row = instructions.addRow([text]);
    const isHeader = text === text.toUpperCase() && text.length > 2;
    row.getCell(1).font = { bold: isHeader, size: isHeader ? 12 : 10, name: 'Calibri' };
  });

  const buf = await workbook.xlsx.writeBuffer();
  return Buffer.from(buf);
}

// ═══════════════ Catalog Export ═══════════════
export async function generateCatalogExport(items: any[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Mecciva Estimator';

  const sheet = workbook.addWorksheet('Catalog');
  sheet.columns = [
    { header: 'Item Number', width: 16 },
    { header: 'Description', width: 45 },
    { header: 'Unit', width: 8 },
    { header: 'List Price', width: 14 },
    { header: 'Category', width: 18 },
    { header: 'Status', width: 10 },
    { header: 'Created', width: 14 },
    { header: 'Updated', width: 14 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.eachCell(cell => {
    cell.fill = navyFill();
    cell.font = { color: { argb: TEAL.replace('FF', '') }, bold: true, size: 11, name: 'Calibri' };
    cell.alignment = { horizontal: 'center' };
  });
  headerRow.height = 28;

  items.forEach((item, i) => {
    const row = sheet.addRow([
      item.itemNumber,
      item.description,
      item.unit,
      Number(item.listPrice),
      item.category,
      item.isActive ? 'Active' : 'Inactive',
      new Date(item.createdAt).toLocaleDateString(),
      new Date(item.updatedAt).toLocaleDateString(),
    ]);
    if (i % 2 === 1) {
      row.eachCell(cell => { cell.fill = lightBlueFill(); });
    }
    row.getCell(1).font = { color: { argb: AMBER.replace('FF', '') }, bold: true, name: 'Consolas', size: 10 };
    row.getCell(4).numFmt = '$#,##0.00';
    row.getCell(4).alignment = { horizontal: 'right' };
  });

  // Summary
  sheet.addRow([]);
  const summaryRow = sheet.addRow([`Total Items: ${items.length}`]);
  summaryRow.getCell(1).font = { bold: true, size: 11 };

  const categories = [...new Set(items.map((i: any) => i.category))];
  categories.forEach(cat => {
    const count = items.filter((i: any) => i.category === cat).length;
    const row = sheet.addRow([`  ${cat}: ${count} items`]);
    row.getCell(1).font = { size: 10, color: { argb: LGRAY.replace('FF', '') } };
  });

  const buf = await workbook.xlsx.writeBuffer();
  return Buffer.from(buf);
}

// ═══════════════ Bulk Export (multiple estimates) ═══════════════
export async function generateBulkExport(estimates: any[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Mecciva Estimator';

  // Summary sheet
  const summary = workbook.addWorksheet('Summary');
  summary.columns = [
    { header: 'MCQ Reference', width: 18 },
    { header: 'Project', width: 30 },
    { header: 'Client', width: 20 },
    { header: 'Status', width: 12 },
    { header: 'Total', width: 16 },
    { header: 'Date', width: 14 },
  ];
  const hdr = summary.getRow(1);
  hdr.eachCell(cell => {
    cell.fill = navyFill();
    cell.font = { color: { argb: TEAL.replace('FF', '') }, bold: true, size: 11, name: 'Calibri' };
  });

  estimates.forEach(est => {
    const row = summary.addRow([
      est.mcqReference,
      est.projectName,
      est.clientName || 'N/A',
      est.status,
      Number(est.total),
      new Date(est.createdAt).toLocaleDateString(),
    ]);
    row.getCell(1).font = { color: { argb: AMBER.replace('FF', '') }, bold: true, name: 'Consolas', size: 10 };
    row.getCell(5).numFmt = '$#,##0.00';
  });

  // Individual sheets for each estimate
  for (const est of estimates) {
    const sheetName = est.mcqReference.replace(/[^a-zA-Z0-9-]/g, '').substring(0, 31);
    const sheet = workbook.addWorksheet(sheetName);
    sheet.columns = [
      { width: 8 }, { width: 16 }, { width: 45 }, { width: 10 },
      { width: 8 }, { width: 14 }, { width: 16 },
    ];
    const h = sheet.addRow(['#', 'Item No.', 'Description', 'Qty', 'Unit', 'U/Price', 'Amount']);
    h.eachCell(cell => {
      cell.fill = navyFill();
      cell.font = { color: { argb: TEAL.replace('FF', '') }, bold: true, size: 10, name: 'Calibri' };
    });
    (est.lineItems || []).forEach((item: any, i: number) => {
      const row = sheet.addRow([
        item.lineNumber, item.itemNumber, item.description,
        Number(item.quantity), item.unit, Number(item.unitPrice), Number(item.totalPrice),
      ]);
      row.getCell(2).font = { color: { argb: AMBER.replace('FF', '') }, name: 'Consolas', size: 10 };
      row.getCell(6).numFmt = '$#,##0.0000';
      row.getCell(7).numFmt = '$#,##0.00';
    });
    sheet.addRow([]);
    sheet.addRow(['', '', '', '', '', 'TOTAL:', Number(est.total)]);
  }

  const buf = await workbook.xlsx.writeBuffer();
  return Buffer.from(buf);
}
