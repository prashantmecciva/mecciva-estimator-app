import nodemailer from 'nodemailer';
import prisma from '../lib/prisma';
import { generateExcel } from './excel.service';
import { generateQuotePDFHTML } from './pdf.service';

function getTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.warn('SMTP not configured, email will be simulated');
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function generateEmailHTML(estimate: any, senderName?: string): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:'DM Sans',Arial,sans-serif;background:#f5f5f5;padding:20px">
  <div style="max-width:600px;margin:0 auto;background:white;border-radius:12px;overflow:hidden">
    <div style="background:#0B1628;padding:24px;text-align:center">
      <div style="display:inline-block;width:40px;height:40px;margin-bottom:8px">
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <polygon points="32,4 60,18 60,46 32,60 4,46 4,18" fill="#0B1628" stroke="#00D4FF" stroke-width="3"/>
          <path d="M18 44V20L26 36L32 24L38 36L46 20V44" stroke="#00D4FF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </svg>
      </div>
      <h1 style="color:#00D4FF;font-size:20px;margin:0">MECCIVA ESTIMATOR</h1>
      <p style="color:#A8BCCC;font-size:12px;margin:4px 0 0">Build Smarter. Quote Faster. Win More.</p>
    </div>
    <div style="padding:32px">
      <p style="color:#333;font-size:14px">Dear ${estimate.clientName || 'Valued Customer'},</p>
      <p style="color:#666;font-size:13px;line-height:1.6">
        Please find attached the quotation for <strong>${estimate.projectName}</strong>.
      </p>
      <div style="background:#f8f9fa;border-radius:8px;padding:20px;margin:20px 0">
        <table style="width:100%;font-size:13px;color:#333">
          <tr><td style="padding:6px 0;color:#888">Quote Reference:</td><td style="text-align:right;font-weight:bold;color:#FF9500;font-family:monospace">${estimate.mcqReference}</td></tr>
          <tr><td style="padding:6px 0;color:#888">Project:</td><td style="text-align:right;font-weight:bold">${estimate.projectName}</td></tr>
          <tr><td style="padding:6px 0;color:#888">Items:</td><td style="text-align:right">${estimate.lineItems?.length || 0} line items</td></tr>
          <tr><td style="padding:6px 0;color:#888">Discount:</td><td style="text-align:right;color:#00D4FF">${estimate.discountPct}% trade discount</td></tr>
          <tr style="border-top:2px solid #00D4FF"><td style="padding:10px 0 6px;font-weight:bold;font-size:15px">Total:</td><td style="text-align:right;font-weight:bold;color:#00D4FF;font-size:18px">$${Number(estimate.total).toLocaleString(undefined, {minimumFractionDigits:2})} USD</td></tr>
        </table>
      </div>
      <p style="color:#666;font-size:13px">This quote is valid for <strong>30 days</strong> from ${new Date(estimate.createdAt).toLocaleDateString()}.</p>
      <p style="color:#666;font-size:13px"><strong>Payment terms:</strong> 50% down, 50% before shipping.</p>
      ${estimate.shareToken ? `<p style="margin:20px 0"><a href="${process.env.CLIENT_URL || 'https://mecciva-estimator-app.netlify.app'}/quote/${estimate.shareToken}" style="display:inline-block;background:#00D4FF;color:#0B1628;padding:12px 24px;border-radius:24px;text-decoration:none;font-weight:bold;font-size:14px">View Quote Online →</a></p>` : ''}
      <p style="color:#666;font-size:13px;margin-top:24px">Best regards,<br><strong>${senderName || 'Mecciva Estimator'}</strong></p>
    </div>
    <div style="background:#0B1628;padding:16px;text-align:center">
      <p style="color:#A8BCCC;font-size:10px;margin:0">Powered by Mecciva Infotech · Build Smarter. Quote Faster. Win More.</p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendEstimateEmail(params: {
  estimateId: string;
  to: string;
  cc?: string;
  senderName?: string;
  customBody?: string;
}): Promise<{ success: boolean; message: string }> {
  const estimate = await prisma.estimate.findUnique({
    where: { id: params.estimateId },
    include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!estimate) throw new Error('Estimate not found');

  const subject = `Quotation ${estimate.mcqReference} — ${estimate.projectName}`;
  const html = params.customBody || generateEmailHTML(estimate, params.senderName);

  // Generate attachments
  const excelBuffer = await generateExcel(estimate);

  const transporter = getTransporter();

  const attachments = [
    {
      filename: `${estimate.mcqReference}_${estimate.projectName.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`,
      content: excelBuffer,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  ];

  let status = 'SENT';
  let message = 'Email sent successfully';

  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@mecciva.com',
        to: params.to,
        cc: params.cc || 'admin@amglazing.com',
        subject,
        html,
        attachments,
      });
    } catch (error) {
      console.error('Email send error:', error);
      status = 'FAILED';
      message = `Email failed: ${(error as Error).message}`;
    }
  } else {
    status = 'SIMULATED';
    message = 'SMTP not configured — email simulated';
  }

  // Log to database
  await prisma.emailLog.create({
    data: {
      estimateId: estimate.id,
      toAddress: params.to,
      cc: params.cc || 'admin@amglazing.com',
      subject,
      status,
      attachments: attachments.map(a => ({ filename: a.filename, type: a.contentType })),
    },
  });

  return { success: status !== 'FAILED', message };
}
