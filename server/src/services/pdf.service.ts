// PDF generation using HTML template - rendered client-side or via external service
// For serverless, we generate an HTML template that can be printed to PDF

export function generateQuotePDFHTML(estimate: any): string {
  const lineItemsHTML = (estimate.lineItems || []).map((item: any, i: number) => {
    const isSL = item.unit === 'SL';
    const descLines = isSL
      ? `${item.description}<br/><span style="color:#888;font-size:9px">Quantity: ${Number(item.quantity)} &nbsp; Size: 2401 &nbsp; Color: 00</span>`
      : item.description;
    const bgColor = i % 2 === 0 ? '#ffffff' : '#EEF6FB';
    return `<tr style="background:${bgColor}">
      <td style="padding:6px 8px;border-bottom:1px solid #ddd;text-align:center;font-size:10px">${(i+1).toFixed(2)}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #ddd;font-family:Consolas,monospace;color:#FF9500;font-weight:bold;font-size:10px">${item.itemNumber}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #ddd;font-size:10px">${descLines}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #ddd;text-align:right;font-size:10px">${Number(item.quantity).toFixed(2)}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #ddd;text-align:center;font-size:10px">${item.unit}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #ddd;text-align:right;font-family:monospace;font-size:10px">${Number(item.unitPrice).toFixed(4)}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #ddd;text-align:right;font-weight:bold;font-size:10px">${formatCurrency(Number(item.totalPrice))}</td>
    </tr>`;
  }).join('');

  const pageCount = Math.ceil((estimate.lineItems?.length || 0) / 20) + 1;
  const date = new Date(estimate.createdAt).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  const validDate = new Date(estimate.validUntil).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${estimate.mcqReference} — Sales Quotation</title>
<style>
  @page { size: letter; margin: 0.5in; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #333; }
  .page-header { margin-bottom: 20px; }
  .header-top { display: flex; justify-content: space-between; margin-bottom: 15px; }
  .supplier-info { font-size: 10px; line-height: 1.5; }
  .supplier-name { font-weight: bold; font-size: 13px; }
  .quote-box { border: 2px solid #333; width: 260px; font-size: 10px; }
  .quote-box-title { background: #333; color: white; padding: 6px 10px; font-weight: bold; font-size: 12px; text-align: center; }
  .quote-box-row { display: flex; border-bottom: 1px solid #ddd; }
  .quote-box-label { width: 100px; padding: 4px 8px; font-weight: bold; background: #f5f5f5; }
  .quote-box-value { flex: 1; padding: 4px 8px; }
  .ship-info { font-size: 10px; line-height: 1.6; margin-bottom: 10px; }
  .terms-text { font-size: 9px; color: #666; line-height: 1.4; max-width: 350px; margin-bottom: 10px; }
  .message-block { background: #f9f9f9; border: 1px solid #ddd; padding: 10px; margin-bottom: 15px; font-size: 10px; }
  .line-items-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
  .line-items-table th { background: #0B1628; color: #00D4FF; padding: 8px; font-size: 10px; text-align: left; }
  .line-items-table th:nth-child(4), .line-items-table th:nth-child(6), .line-items-table th:nth-child(7) { text-align: right; }
  .line-items-table th:nth-child(5) { text-align: center; }
  .totals-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  .totals-table td { padding: 6px 10px; font-size: 11px; }
  .totals-row { border-top: 2px double #00D4FF; }
  .total-label { text-align: right; font-weight: bold; }
  .total-value { text-align: right; font-family: monospace; }
  .discount { color: #FF3D5A; }
  .grand-total { font-size: 14px; font-weight: bold; color: #00D4FF; }
  .footer { margin-top: 30px; padding-top: 10px; border-top: 1px solid #ddd; font-size: 8px; color: #999; text-align: center; line-height: 1.5; }
  .mecciva-footer { margin-top: 5px; font-size: 9px; color: #00D4FF; font-weight: bold; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
  <div class="page-header">
    <div class="header-top">
      <div>
        <div class="supplier-info">
          <div class="supplier-name">Arcadia Products LLC</div>
          2301 E Vernon Ave<br>
          Vernon, CA 90058<br>
          USA
        </div>
        <div class="ship-info" style="margin-top:12px">
          <strong>Ship Via:</strong> Common Carrier<br>
          <strong>Ship To:</strong> C000000246<br>
          <strong>AM GLAZING CONTRACTORS ARTESIA</strong><br>
          - WILL CALL VERNON<br>
          2301 E VERNON AVE<br>
          VERNON, CA 90058<br>
          USA
        </div>
        <div class="terms-text">
          QUOTE IS VALID FOR 30 DAYS.<br>
          THIS QUOTATION IS OUR OFFER TO SUPPLY THE LISTED ITEMS AT THE PRICES SHOWN ON THE QUOTATION. IT IS NOT A CONTRACT TO SELL AND SHOULD BE REVIEWED FOR COMPLETENESS AND ACCURACY.
        </div>
      </div>
      <div>
        <div style="text-align:right;margin-bottom:10px">
          <span style="font-size:9px;color:#666">Arcadia Custom</span><br>
          <span style="font-size:9px;color:#666">Telephone: 323-269-7300</span>
        </div>
        <div class="quote-box">
          <div class="quote-box-title">Sales Quotation</div>
          <div class="quote-box-row"><div class="quote-box-label">Page</div><div class="quote-box-value">1 of ${pageCount}</div></div>
          <div class="quote-box-row"><div class="quote-box-label">Number</div><div class="quote-box-value">${estimate.mcqReference}</div></div>
          <div class="quote-box-row"><div class="quote-box-label">Date</div><div class="quote-box-value">${date}</div></div>
          <div class="quote-box-row"><div class="quote-box-label">Your Ref</div><div class="quote-box-value"></div></div>
          <div class="quote-box-row"><div class="quote-box-label">Sales</div><div class="quote-box-value">${estimate.clientName || 'AM Glazing'}</div></div>
          <div class="quote-box-row"><div class="quote-box-label">Payment</div><div class="quote-box-value">50Down 50B4S</div></div>
          <div class="quote-box-row"><div class="quote-box-label">Job ID</div><div class="quote-box-value"></div></div>
          <div class="quote-box-row"><div class="quote-box-label">Job Name</div><div class="quote-box-value">${estimate.projectName}</div></div>
          <div class="quote-box-row"><div class="quote-box-label">Warehouse</div><div class="quote-box-value">AAE</div></div>
        </div>
      </div>
    </div>
    <div class="message-block">
      <strong>Message:</strong><br>
      JOB: ${estimate.projectName}<br>
      Customer: ${estimate.clientName || 'AM GLAZING'}<br>
      Attn: ${estimate.clientEmail || ''}<br>
      ****************************
    </div>
  </div>

  <table class="line-items-table">
    <thead>
      <tr>
        <th style="width:60px">Line Num</th>
        <th style="width:100px">Item Number</th>
        <th>Description</th>
        <th style="width:60px;text-align:right">Qty</th>
        <th style="width:40px;text-align:center">Unit</th>
        <th style="width:90px;text-align:right">Unit Price</th>
        <th style="width:100px;text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${lineItemsHTML}
    </tbody>
  </table>

  <table class="totals-table" style="width:400px;margin-left:auto">
    <tr>
      <td class="total-label">Sales Subtotal:</td>
      <td class="total-value">${formatCurrency(Number(estimate.subtotal))}</td>
    </tr>
    <tr>
      <td class="total-label">Trade Discount (${estimate.discountPct}%):</td>
      <td class="total-value discount">-${formatCurrency(Number(estimate.discount))}</td>
    </tr>
    <tr>
      <td class="total-label">Net Amount:</td>
      <td class="total-value">${formatCurrency(Number(estimate.netAmount))}</td>
    </tr>
    <tr>
      <td class="total-label">Sales Tax (${estimate.taxRate}%):</td>
      <td class="total-value">${formatCurrency(Number(estimate.taxAmount))}</td>
    </tr>
    <tr class="totals-row">
      <td class="total-label grand-total">TOTAL:</td>
      <td class="total-value grand-total">${formatCurrency(Number(estimate.total))} USD</td>
    </tr>
  </table>

  <div class="footer">
    Unless otherwise mutually agreed to in writing, this order is subject to the Arcadia Terms of Sale
    as agreed to in the customer application. Freight is excluded unless specifically noted.
    Sales tax is subject to change if the quote or delivery address changes.
    <div class="mecciva-footer">Generated by Mecciva Estimator · mecciva.com</div>
  </div>
</body>
</html>`;
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
