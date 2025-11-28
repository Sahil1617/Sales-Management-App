const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { sendEmail } = require('./emailService');

function currency(val) {
  const n = Number(val) || 0;
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

async function generatePdfFromHtml(html, outPath) {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.emulateMediaType('screen');
    await page.pdf({ 
      path: outPath, 
      format: 'A4', 
      printBackground: true, 
      margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' } 
    });
    await page.close();
  } finally {
    await browser.close();
  }
}

function buildHtml(journey, options = {}) {
  const {
    finalBudget = 0,
    paymentMode = 'one-time',
    installments = 0,
    installmentSchedule = '',
    otherServices = [],
    note = '',
    requirements: sentRequirements,
    requirementOption = undefined,
    offerTitle = '',
    offerExpiry = '',
    discountType = 'percent || flat',
    discountValue = 0,
    installmentAmounts = [],
    installmentDates = [],
  } = options;

  const budget = Number(finalBudget) || 0;
  const parsedDiscountValue = Number(discountValue) || 0;
  const isFixedDiscount = discountType === 'percent' || discountType === 'flat';
  const discountAmount = isFixedDiscount ? parsedDiscountValue : (budget * (parsedDiscountValue / 100));
  const discounted = Math.max(0, budget - discountAmount);
  const gst = discounted * 0.1;
  const computedDeal = Number((discounted + gst).toFixed(2));

  const rowsHtml = [
    { label: 'Base Amount', value: currency(budget) },
    { label: `Discount (${discountType === 'flat' ? 'Rs.' + parsedDiscountValue : parsedDiscountValue + '%'})`, value: `-${currency(discountAmount)}` },
    { label: 'Subtotal', value: currency(discounted) },
    { label: 'GST (10%)', value: currency(gst) },
  ];

  const escape = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  };

  const renderItemLabel = (x) => {
    if (!x && x !== 0) return '';
    if (typeof x === 'string') return escape(x);
    if (typeof x === 'number') return escape(x);
    if (typeof x === 'object') {
      return escape(x.name || x.label || x.title || JSON.stringify(x));
    }
    return escape(String(x));
  };

  const servicesHtml = otherServices && otherServices.length > 0 
    ? `<ul style="margin:0;padding-left:20px;color:#374151">${otherServices.map(s => `<li style="margin:5px 0;font-size:13px">${renderItemLabel(s)}</li>`).join('')}</ul>` 
    : '<div style="color:#9CA3AF;font-style:italic;font-size:13px">No additional services</div>';
    
  const productsHtml = journey.products && journey.products.length > 0 
    ? `<ul style="margin:0;padding-left:20px;color:#374151">${journey.products.map(p => `<li style="margin:5px 0;font-size:13px">${renderItemLabel(p)}</li>`).join('')}</ul>` 
    : '<div style="color:#9CA3AF;font-style:italic;font-size:13px">No products specified</div>';

  let installmentsHtml = '<div style="color:#9CA3AF;font-style:italic;font-size:13px">Not applicable</div>';
  if (paymentMode === 'installment' && installmentAmounts && installmentAmounts.length > 0) {
    const rows = installmentAmounts.map((amt, i) => {
      const d = installmentDates && installmentDates[i] ? installmentDates[i] : '';
      return `<tr><td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;font-size:13px">Installment ${i + 1}${d ? ` <span style="color:#6B7280;font-size:12px">(${d})</span>` : ''}</td><td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;text-align:right;font-weight:600;font-size:13px">${currency(amt)}</td></tr>`;
    }).join('');
    installmentsHtml = `<table style="width:100%;border-collapse:collapse;margin-top:8px"><tbody>${rows}</tbody></table>`;
  }

  const quoteNumber = options.quoteNumber || '';
  const salesName = journey.salesMember?.name || '';
  const salesEmail = journey.salesMember?.email || '';

  return `
  <!doctype html>
  <html>
  <head>
    <meta charset="utf-8" />
    <title>Quotation - ${journey.companyName}</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      
      * {
        box-sizing: border-box;
      }
      
      @page {
        margin: 10mm;
      }
      
      body { 
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; 
        color: #111827; 
        margin: 0;
        padding: 0;
        background: #ffffff;
        font-size: 14px;
      }
      
      .page-break {
        page-break-before: always;
      }
      
      .avoid-break {
        page-break-inside: avoid;
      }
      
      .header { 
        background: linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%);
        color: #fff; 
        padding: 24px 30px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(30, 64, 175, 0.15);
        margin-bottom: 24px;
      }
      
      .container { 
        padding: 0;
        background: #fff;
        max-width: 100%;
        margin: 0 auto;
      }
      
      .title { 
        font-size: 26px; 
        font-weight: 700; 
        letter-spacing: 0.3px;
        margin-bottom: 4px;
      }
      
      .subtitle {
        font-size: 12px;
        opacity: 0.95;
        font-weight: 500;
      }
      
      .badge {
        display: inline-block;
        background: rgba(255,255,255,0.25);
        padding: 5px 12px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.5px;
        backdrop-filter: blur(10px);
      }
      
      .card { 
        border: 1px solid #E5E7EB; 
        padding: 16px;
        border-radius: 10px;
        background: #FFFFFF;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
      }
      
      .card-highlight {
        background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
        border: 1px solid #BAE6FD;
      }
      
      .section-title {
        font-size: 15px;
        font-weight: 700;
        color: #111827;
        margin: 0 0 10px 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .section-icon {
        width: 18px;
        height: 18px;
        display: inline-block;
      }
      
      table { 
        width: 100%; 
        border-collapse: collapse; 
        margin-top: 10px; 
      }
      
      th { 
        padding: 10px; 
        border-bottom: 2px solid #E5E7EB; 
        text-align: left;
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: #6B7280;
      }
      
      td { 
        padding: 10px; 
        border-bottom: 1px solid #F3F4F6; 
        text-align: left;
        font-size: 13px;
      }
      
      tr:last-child td {
        border-bottom: none;
      }
      
      .right { 
        text-align: right; 
      }
      
      .total { 
        background: linear-gradient(135deg, #10B981 0%, #059669 100%);
        color: #fff; 
        padding: 14px 18px;
        border-radius: 8px;
        text-align: center; 
        font-weight: 700;
        font-size: 16px;
        margin-top: 12px;
        box-shadow: 0 4px 8px rgba(16, 185, 129, 0.2);
      }
      
      .muted { 
        color: #6B7280;
        font-size: 12px;
      }
      
      .label {
        color: #6B7280;
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 3px;
      }
      
      .value {
        color: #111827;
        font-weight: 600;
        font-size: 13px;
      }
      
      .divider {
        height: 1px;
        background: #E5E7EB;
        margin: 12px 0;
      }
      
      .info-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
      }
      
      .footer {
        margin-top: 20px;
        padding-top: 16px;
        border-top: 2px solid #E5E7EB;
        font-size: 11px;
        color: #6B7280;
        text-align: center;
      }
      
      .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
      }
      
      .full-width {
        grid-column: 1 / -1;
      }
      
      @media print {
        .avoid-break {
          page-break-inside: avoid !important;
        }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header avoid-break">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div class="title">QUOTATION</div>
            <div class="subtitle">${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:17px;font-weight:700;margin-bottom:4px">${escape(journey.companyName)}</div>
            <div class="subtitle">${escape(journey.location || '')}</div>
            <div style="height:8px"></div>
            <div class="badge">${escape(quoteNumber)}</div>
          </div>
        </div>
      </div>

      <!-- Client and Quote Summary -->
      <div style="display:flex;gap:20px;margin-bottom:20px" class="avoid-break">
        <div style="flex:1">
          <div class="label">BILL TO</div>
          <div style="font-weight:700;font-size:15px;margin-bottom:4px">${escape(journey.clientName || 'N/A')}</div>
          <div class="muted">${escape(journey.clientEmail || '')}${journey.clientPhone ? ` • ${escape(journey.clientPhone)}` : ''}</div>
          <div class="muted">GST: ${escape(journey.gstNo || 'N/A')}</div>
          <div class="muted">${escape(journey.location || '')}</div>
        </div>
        <div style="width:280px">
          <div class="card card-highlight">
            <div class="info-row">
              <div class="label">VALID UNTIL</div>
              <div class="value">${escape(offerExpiry || '30 days')}</div>
            </div>
            <div class="divider"></div>
            <div class="label">SALES EXECUTIVE</div>
            <div class="value" style="margin-top:3px">${escape(salesName)}</div>
            <div class="muted" style="margin-top:2px">${escape(salesEmail)}</div>
          </div>
        </div>
      </div>

      <!-- Requirements Section -->
      <div style="margin-bottom:20px" class="avoid-break">
        <h4 class="section-title">
          <svg class="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Requirements
        </h4>
        <div class="grid-2">
          <div class="card">
            <div class="label" style="margin-bottom:6px">REQUIREMENT OPTION</div>
            <div style="font-size:13px;color:#111827">${escape(requirementOption || journey.requirementOption || 'N/A')}</div>
          </div>
          <div class="card">
            <div class="label" style="margin-bottom:6px">BRIEF REQUIREMENT</div>
            <div style="font-size:13px;color:#111827">${escape(sentRequirements || journey.requirements || 'N/A')}</div>
          </div>
        </div>
      </div>

      <!-- Products -->
      <div style="margin-bottom:20px" class="avoid-break">
        <h4 class="section-title">
          <svg class="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          Products
        </h4>
        <div class="card">${productsHtml}</div>
      </div>

      <!-- Quotation Breakdown and Other Services - Now stacked vertically to avoid page break -->
      <div style="margin-bottom:20px" class="avoid-break">
        <h4 class="section-title">
          <svg class="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          Quotation Breakdown
        </h4>
        <div class="card">
          <table>
            <thead><tr><th>DESCRIPTION</th><th class="right">AMOUNT (INR)</th></tr></thead>
            <tbody>
              ${rowsHtml.map(r => `<tr><td style="font-weight:500">${r.label}</td><td class="right" style="font-weight:600">${r.value}</td></tr>`).join('')}
            </tbody>
          </table>
          <div class="total">TOTAL PAYABLE: ${currency(computedDeal)}</div>
        </div>
      </div>

      <div style="margin-bottom:20px" class="avoid-break">
        <h4 class="section-title">
          <svg class="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Other Services
        </h4>
        <div class="card">${servicesHtml}</div>
      </div>

      <!-- Payment Details -->
      <div style="margin-bottom:20px" class="avoid-break">
        <h4 class="section-title">
          <svg class="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
          Payment Details
        </h4>
        <div class="card">
          <div class="info-row">
            <div class="label">PAYMENT MODE</div>
            <div class="value">${paymentMode === 'one-time' ? 'One-Time Payment' : 'Installment Plan'}</div>
          </div>
          ${paymentMode === 'installment' ? `<div style="margin-top:10px">${installmentsHtml}</div>` : ''}
          <div class="divider"></div>
          <div style="display:flex;gap:24px">
            <div>
              <div class="label">DISCOUNT TYPE</div>
              <div class="value" style="margin-top:3px">${escape(discountType || 'None')}</div>
            </div>
            <div>
              <div class="label">DISCOUNT VALUE</div>
              <div class="value" style="margin-top:3px">${escape(discountValue) || '0'}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Notes -->
      ${note ? `
      <div style="margin-bottom:20px" class="avoid-break">
        <h4 class="section-title">
          <svg class="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Notes
        </h4>
        <div class="card">${note || '<span style="color:#9CA3AF;font-style:italic;font-size:13px">No additional notes</span>'}</div>
      </div>
      ` : ''}

      <!-- Special Offer -->
      ${offerTitle ? `
      <div style="margin-bottom:20px" class="avoid-break">
        <h4 class="section-title">
          <svg class="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
          Special Offer
        </h4>
        <div class="card" style="background:linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);border-color:#FCD34D">
          <div style="font-weight:600;color:#92400E;font-size:14px">${escape(offerTitle)}</div>
          ${offerExpiry ? `<div class="muted" style="margin-top:3px;color:#B45309">Valid until ${escape(offerExpiry)}</div>` : ''}
        </div>
      </div>
      ` : ''}

      <div class="footer avoid-break">
        <div style="font-weight:600;color:#374151;font-size:12px">This quotation was prepared by ${escape(salesName || 'Sales Team')}</div>
        <div style="margin-top:6px">Thank you for considering our services. We look forward to working with you.</div>
      </div>
    </div>
  </body>
  </html>
  `;
}

function buildEmailHtml(journey, options = {}, quoteNum) {
  const {
    finalBudget = 0,
    paymentMode = 'one-time',
    otherServices = [],
    note = '',
    requirements: sentRequirements,
    requirementOption = undefined,
    offerTitle = '',
    offerExpiry = '',
    discountType = 'percent',
    discountValue = 0,
    installmentAmounts = [],
    installmentDates = [],
    dealAmount = 0,
  } = options;

  const budget = Number(finalBudget) || 0;
  const parsedDiscountValue = Number(discountValue) || 0;
  const isFixedDiscount = discountType === 'fixed' || discountType === 'flat';
  const discountAmount = isFixedDiscount ? parsedDiscountValue : (budget * (parsedDiscountValue / 100));
  const discounted = Math.max(0, budget - discountAmount);
  const gst = discounted * 0.1;
  const finalDealAmount = Number((dealAmount || (discounted + gst)).toFixed(2));

  const escape = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  };

  const salesName = journey.salesMember?.name || 'Sales Team';
  const salesEmail = journey.salesMember?.email || '';

  return `
  <!doctype html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        line-height: 1.6;
        color: #374151;
        margin: 0;
        padding: 0;
        background-color: #F3F4F6;
      }
      .email-container {
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff;
      }
      .header {
        background: linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%);
        color: #ffffff;
        padding: 32px 24px;
        text-align: center;
      }
      .header h1 {
        margin: 0 0 8px 0;
        font-size: 28px;
        font-weight: 700;
      }
      .header .quote-number {
        display: inline-block;
        background: rgba(255,255,255,0.2);
        padding: 6px 16px;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.5px;
        margin-top: 8px;
      }
      .content {
        padding: 32px 24px;
      }
      .greeting {
        font-size: 16px;
        color: #111827;
        margin-bottom: 16px;
      }
      .intro {
        color: #4B5563;
        margin-bottom: 24px;
        line-height: 1.7;
      }
      .info-card {
        background: #F9FAFB;
        border: 1px solid #E5E7EB;
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 20px;
      }
      .info-row {
        display: flex;
        justify-content: space-between;
        padding: 10px 0;
        border-bottom: 1px solid #E5E7EB;
      }
      .info-row:last-child {
        border-bottom: none;
      }
      .info-label {
        color: #6B7280;
        font-size: 13px;
        font-weight: 600;
      }
      .info-value {
        color: #111827;
        font-weight: 600;
        text-align: right;
      }
      .highlight-box {
        background: linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%);
        border-left: 4px solid #3B82F6;
        padding: 16px 20px;
        border-radius: 8px;
        margin: 20px 0;
      }
      .highlight-box .amount {
        font-size: 24px;
        font-weight: 700;
        color: #1E40AF;
      }
      .installments {
        margin-top: 12px;
      }
      .installment-item {
        padding: 10px 12px;
        background: #ffffff;
        border-radius: 6px;
        margin-bottom: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .list-section {
        margin: 20px 0;
      }
      .list-section h3 {
        font-size: 14px;
        color: #374151;
        margin-bottom: 12px;
        font-weight: 600;
      }
      .list-section ul {
        margin: 0;
        padding-left: 20px;
        color: #4B5563;
      }
      .list-section li {
        margin: 6px 0;
      }
      .offer-banner {
        background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
        border: 2px solid #FCD34D;
        border-radius: 12px;
        padding: 20px;
        margin: 20px 0;
        text-align: center;
      }
      .offer-banner .title {
        font-size: 16px;
        font-weight: 700;
        color: #92400E;
        margin-bottom: 4px;
      }
      .offer-banner .expiry {
        font-size: 13px;
        color: #B45309;
      }
      .footer {
        background: #F9FAFB;
        padding: 24px;
        text-align: center;
        border-top: 1px solid #E5E7EB;
      }
      .footer .signature {
        color: #111827;
        font-weight: 600;
        margin-bottom: 4px;
      }
      .footer .details {
        color: #6B7280;
        font-size: 13px;
      }
      .footer .note {
        margin-top: 16px;
        font-size: 12px;
        color: #9CA3AF;
        line-height: 1.5;
      }
      .button {
        display: inline-block;
        background: linear-gradient(135deg, #10B981 0%, #059669 100%);
        color: #ffffff;
        padding: 12px 24px;
        border-radius: 8px;
        text-decoration: none;
        font-weight: 600;
        margin: 16px 0;
      }
    </style>
  </head>
  <body>
    <div class="email-container">
      <div class="header">
        <h1>Official Quotation</h1>
        <div>${escape(journey.companyName)}</div>
        <div class="quote-number">${escape(quoteNum)}</div>
      </div>
      
      <div class="content">
        <div class="greeting">Dear ${escape(journey.clientName || 'Valued Client')},</div>
        
        <div class="intro">
          Thank you for your interest in our services. Please find attached the official quotation for your requirements. 
          We have carefully reviewed your needs and prepared a comprehensive proposal tailored to your specifications.
        </div>

        <div class="info-card">
            <div class="info-row">
              <div class="info-label">Requirement: </div>
              <div class="info-value">${escape(requirementOption || journey.requirementOption || 'As discussed')}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Brief Requirement: </div>
              <div class="info-value">${escape(sentRequirements || journey.requirements || '')}</div>
            </div>
          <div class="info-row">
            <div class="info-label">Payment Mode: </div>
            <div class="info-value">${paymentMode === 'one-time' ? 'One-Time Payment' : 'Installment Plan'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Valid Until: </div>
            <div class="info-value">${escape(offerExpiry || '30 days from issue')}</div>
          </div>
        </div>

        <div class="highlight-box">
          <div class="info-label">Total Payable (incl. GST)</div>
          <div class="amount">${currency(finalDealAmount)}</div>
        </div>

        ${otherServices && otherServices.length > 0 ? `
        <div class="list-section">
          <h3>⚙️ Additional Services</h3>
          <ul>
            ${otherServices.map(s => {
              const label = typeof s === 'string' ? s : (s.name || s.label || s.title || JSON.stringify(s));
              return `<li>${escape(label)}</li>`;
            }).join('')}
          </ul>
        </div>
        ` : ''}

        ${offerTitle ? `
        <div class="offer-banner">
          <div class="title">🎉 ${escape(offerTitle)}</div>
          ${offerExpiry ? `<div class="expiry">Valid until ${escape(offerExpiry)}</div>` : ''}
        </div>
        ` : ''}

        ${note ? `
        <div class="info-card">
          <div class="info-label" style="margin-bottom:8px">📝 Additional Notes</div>
          <div style="color:#374151;line-height:1.6">${escape(note)}</div>
        </div>
        ` : ''}

        <div style="margin-top:24px;color:#4B5563;line-height:1.7">
          Please review the attached PDF for complete details. Should you have any questions or require clarification 
          on any aspect of this quotation, please don't hesitate to reach out.
        </div>
      </div>

      <div class="footer">
        <div class="signature">${escape(salesName)}</div>
        <div class="details">${escape(salesEmail)}</div>
        <div class="note">
          This quotation is valid for the period specified above. We appreciate your business and look forward 
          to the opportunity to serve you. Please note that terms and conditions apply.
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}

async function createAndSendQuote(journey, options = {}) {
  // compute quote number and filename
  const timestamp = Date.now();
  const quoteNum = `QT-${journey._id.toString().slice(-8).toUpperCase()}`;
  const filename = `quote-${journey._id}-${timestamp}.pdf`;
  const outDir = path.join(__dirname, '..', 'uploads', 'quotes');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const filePath = path.join(outDir, filename);

  const html = buildHtml(journey, { ...options, quoteNumber: quoteNum });
  await generatePdfFromHtml(html, filePath);

  // prepare email
  const recipients = [journey.clientEmail, journey.salesMember?.email].filter(Boolean);

  // compute a deal amount if not provided (mirror buildHtml logic)
  const budgetOpt = Number(options.finalBudget) || 0;
  const discVal = Number(options.discountValue) || 0;
  const isFixed = (options.discountType === 'fixed' || options.discountType === 'flat');
  const discAmt = isFixed ? discVal : budgetOpt * (discVal / 100);
  const discountedOpt = Math.max(0, budgetOpt - discAmt);
  const gstOpt = discountedOpt * 0.1;
  const finalDealAmount = Number((options.dealAmount || (discountedOpt + gstOpt)).toFixed(2));

  // Build a detailed plain-text summary for the email
  const textLabel = (x) => {
    if (x === null || x === undefined) return '';
    if (typeof x === 'string' || typeof x === 'number') return String(x);
    if (typeof x === 'object') return x.name || x.label || x.title || JSON.stringify(x);
    return String(x);
  };

  const lines = [];
  lines.push(`Dear ${journey.clientName || 'Client'},`);
  lines.push('');
  lines.push(`Please find attached the official quotation (${quoteNum}) for ${journey.companyName}.`);
  lines.push('');
  lines.push(`Requirement: ${textLabel(options.requirementOption || journey.requirementOption || '')}`);
  lines.push(`Brief Requirement: ${textLabel(options.requirements || journey.requirements || '')}`);
  lines.push(`Final Budget: ${currency(budgetOpt)}`);
  if (options.discountType) {
    lines.push(`Discount: ${isFixed ? `₹${discVal}` : `${discVal}%`} (${options.discountType})`);
  }
  lines.push(`Total Payable (incl. GST): ${currency(finalDealAmount)}`);
  lines.push(`Payment Mode: ${options.paymentMode || 'one-time'}`);
  if (options.paymentMode === 'installment' && options.installmentAmounts && options.installmentAmounts.length) {
    lines.push('Installments:');
    options.installmentAmounts.forEach((amt, i) => {
      const d = options.installmentDates && options.installmentDates[i] ? ` on ${options.installmentDates[i]}` : '';
      lines.push(`  - Installment ${i + 1}: ${currency(amt)}${d}`);
    });
  }
  if (options.otherServices && options.otherServices.length) {
    lines.push('Other Services:');
    options.otherServices.forEach(s => lines.push(`  - ${textLabel(s)}`));
  }
  if (journey.products && journey.products.length) {
    lines.push('Products:');
    journey.products.forEach(p => lines.push(`  - ${textLabel(p)}`));
  }
  lines.push('');
  lines.push(`Offer: ${textLabel(options.offerTitle || '')}`);
  lines.push(`Valid Until: ${options.offerExpiry || '30 days from issue'}`);
  lines.push('');
  lines.push('Best Regards,');
  lines.push(journey.salesMember?.name || 'Sales Team');

  const text = lines.join('\n');

  // Build enhanced HTML email
  const emailHtml = buildEmailHtml(journey, { ...options, dealAmount: finalDealAmount }, quoteNum);

  // send email with attachment
  await sendEmail({
    to: recipients,
    subject: `Official Quotation - ${journey.companyName} [${quoteNum}]`,
    text,
    html: emailHtml,
    attachments: [{ filename, path: filePath }],
  });

  return {
    pdfPath: filePath,
    pdfUrl: `/uploads/quotes/${filename}`,
    quoteNumber: quoteNum,
    generatedAt: new Date(),
  };
}

module.exports = { createAndSendQuote };