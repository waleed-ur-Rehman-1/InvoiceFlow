import PDFDocument from "pdfkit";
import { pdfCurrency } from "./currencies.js";
import { getTemplate } from "./invoiceTemplates.js";

function hexToRgb(hex, fallback = "#111827") {
  const h = (hex || fallback).replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16) || 17,
    g: parseInt(h.slice(2, 4), 16) || 24,
    b: parseInt(h.slice(4, 6), 16) || 39
  };
}
const rgb = (c) => `rgb(${c.r},${c.g},${c.b})`;
const fmt = (n) => Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function drawLogo(doc, logoUrl, x, y, w = 64, h = 44) {
  if (!logoUrl || typeof logoUrl !== "string" || !logoUrl.startsWith("data:image/")) return false;
  const m = /^data:image\/(png|jpeg|jpg|gif|webp);base64,(.+)$/.exec(logoUrl);
  if (!m) return false;
  try {
    doc.image(Buffer.from(m[2], "base64"), x, y, { fit: [w, h], align: "left", valign: "center" });
    return true;
  } catch {
    return false;
  }
}

function drawTable(doc, data, cur, brandHex, textHex, { compact = false, grid = false, accentHeader = true, startY }) {
  const pageW = doc.page.width;
  const margin = compact ? 30 : 40;
  const left = margin;
  const right = pageW - margin;
  const col = {
    desc: left,
    qty: right - 300,
    rate: right - 220,
    tax: right - 130,
    amount: right - 55
  };
  let y = startY;
  const rowH = compact ? 20 : 24;

  if (accentHeader) {
    doc.rect(left, y, right - left, rowH).fill(brandHex);
    doc.fontSize(compact ? 7.5 : 8.5).font("Helvetica-Bold").fillColor("#ffffff");
  } else {
    doc.fontSize(compact ? 7.5 : 8.5).font("Helvetica-Bold").fillColor(textHex);
  }
  doc.text("ITEM DESCRIPTION", col.desc + 4, y + 7, { width: 260 });
  doc.text("QTY", col.qty, y + 7, { width: 40, align: "right" });
  doc.text("RATE", col.rate, y + 7, { width: 60, align: "right" });
  doc.text("TAX", col.tax, y + 7, { width: 45, align: "right" });
  doc.text("AMOUNT", col.amount, y + 7, { width: 55, align: "right" });
  y += rowH;
  if (!accentHeader || grid) {
    doc.moveTo(left, y).lineTo(right, y).strokeColor("#cbd5e1").lineWidth(0.5).stroke();
  }

  doc.font("Helvetica").fontSize(compact ? 8.5 : 9.5).fillColor(textHex);
  const lines = data.lines?.length ? data.lines : [{ description: "", quantity: 0, unitPrice: 0 }];

  lines.forEach((l, i) => {
    if (grid && i % 2 === 1) {
      doc.rect(left, y, right - left, rowH).fill("#f8fafc");
    }
    const qty = l.quantity || 0;
    const rate = l.unitPrice || 0;
    const amount = qty * rate;
    const lineTaxRate = l.taxRate != null ? Number(l.taxRate) : Number(data.taxRate || 0);
    const lineTax = amount * (lineTaxRate / 100);

    const textY = y + (compact ? 6 : 7);
    doc.fillColor(textHex)
      .text(l.description || "", col.desc + 4, textY, { width: 250 })
      .text(String(qty), col.qty, textY, { width: 40, align: "right" })
      .text(fmt(rate), col.rate, textY, { width: 60, align: "right" })
      .text(`${lineTaxRate}%`, col.tax, textY, { width: 45, align: "right" })
      .text(fmt(amount), col.amount, textY, { width: 55, align: "right" });

    const h = Math.max(rowH, doc.heightOfString(l.description || "", { width: 250 }) + 12);
    if (grid) {
      doc.moveTo(left, y + h).lineTo(right, y + h).strokeColor("#e2e8f0").lineWidth(0.5).stroke();
      [col.qty - 4, col.rate - 4, col.tax - 4, col.amount - 4].forEach(x => {
        doc.moveTo(x, y).lineTo(x, y + h).strokeColor("#e2e8f0").lineWidth(0.5).stroke();
      });
    }
    y += h;
    if (y > doc.page.height - 220) {
      doc.addPage();
      y = 40;
    }
  });

  return y;
}

function drawTotals(doc, data, cur, brandHex, textHex, y, x = null) {
  const t = data.totals || {};
  const width = 200;
  const tX = x ?? (doc.page.width - 40 - width);
  let rowY = y + 12;
  const drawRow = (label, value, bold = false) => {
    doc.fontSize(9).font(bold ? "Helvetica-Bold" : "Helvetica").fillColor(textHex);
    doc.text(label, tX, rowY, { width: 90 });
    doc.text(`${cur}${fmt(value)}`, tX + 90, rowY, { width: 110, align: "right" });
    rowY += 15;
  };

  drawRow("Sub Total", t.subtotal);
  drawRow(data.taxLabel || "Tax", t.tax);
  if (t.discount) drawRow("Discount", -t.discount);
  if (t.shipping) drawRow("Shipping", t.shipping);
  doc.moveTo(tX, rowY - 3).lineTo(tX + width, rowY - 3).strokeColor("#cbd5e1").stroke();
  rowY += 3;
  drawRow("TOTAL", t.total, true);
  if (t.amountPaid) drawRow("Amount Paid", -t.amountPaid);

  rowY += 4;
  doc.rect(tX, rowY, width, 22).fill(brandHex);
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(10)
    .text("BALANCE DUE", tX + 6, rowY + 6)
    .text(`${cur}${fmt(t.balanceDue)}`, tX + 6, rowY + 6, { width: width - 12, align: "right" });
  return rowY + 32;
}

function drawFooterNotes(doc, data, textHex, startY) {
  let y = Math.max(startY, doc.y) + 14;
  const x = 40;
  const w = doc.page.width - 80;

  const block = (title, text) => {
    if (!text) return;
    if (y > doc.page.height - 80) { doc.addPage(); y = 40; }
    doc.fontSize(8).font("Helvetica-Bold").fillColor("#64748b").text(title.toUpperCase(), x, y);
    y += 11;
    doc.fontSize(8.5).font("Helvetica").fillColor(textHex).text(text, x, y, { width: w });
    y += doc.heightOfString(text, { width: w }) + 10;
  };

  block("Notes", data.notes);
  block("Terms & Conditions", data.terms);
  block("Payment Instructions", data.paymentInstructions);
  block("Bank Details", data.bankDetails);
  if (data.paymentLink) block("Pay Online", data.paymentLink);
}

export function renderInvoicePdf(data, res) {
  const doc = new PDFDocument({ size: "A4", margin: 40, bufferPages: true });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="${data.invoiceNumber || "invoice"}.pdf"`);
  doc.pipe(res);

  const tpl = getTemplate(data.template);
  const accent = hexToRgb(data.themeColor || data.business?.brandColor || tpl.accent, tpl.accent);
  const text = hexToRgb(data.fontColor || "#111827", "#111827");
  const brand = rgb(accent);
  const ink = rgb(text);
  const cur = pdfCurrency(data.currency);
  const labels = {
    from: data.labels?.from || "FROM",
    billTo: data.labels?.billTo || "BILL TO",
    shipTo: data.labels?.shipTo || "SHIP TO",
    invoice: data.labels?.invoice || "INVOICE"
  };

  // Always white background paper
  doc.rect(0, 0, doc.page.width, doc.page.height).fill("#ffffff");

  const layout = tpl.layout;
  let y = 40;

  // ---------- LAYOUT: MODERN / SERVICE / CONSULTING / SALES / DELIVERY / MEDICAL / HOTEL / MICROSOFT ----------
  if (["modern","service","consulting","sales","delivery","medical","hotel","microsoft","freelance","construction"].includes(layout)) {
    // Top colored header bar
    doc.rect(0, 0, doc.page.width, 92).fill(brand);
    drawLogo(doc, data.business?.logoUrl, 40, 22, 64, 48);
    doc.fillColor("#ffffff").fontSize(17).font("Helvetica-Bold")
      .text(data.business?.name || "Your Company", 115, 34, { width: 280 });
    if (data.business?.address) {
      doc.fontSize(8).font("Helvetica").fillColor("#f1f5f9")
        .text(data.business.address, 115, 56, { width: 280 });
    }
    doc.fontSize(24).font("Helvetica-Bold").fillColor("#ffffff")
      .text(labels.invoice, 0, 30, { align: "right", width: doc.page.width - 40 });
    doc.fontSize(10).font("Helvetica").fillColor("#f1f5f9")
      .text(`#${data.invoiceNumber || "-"}`, 0, 60, { align: "right", width: doc.page.width - 40 });
    y = 112;
  } else if (layout === "zoho") {
    // Zoho Standard: white paper, logo top-left, INVOICE top-right, clean green lines
    const hasLogo = drawLogo(doc, data.business?.logoUrl, 40, 40, 64, 56);
    doc.fillColor(ink).fontSize(22).font("Helvetica-Bold")
      .text(labels.invoice, 0, 44, { align: "right", width: doc.page.width - 40 });
    doc.fontSize(8.5).font("Helvetica").fillColor("#64748b")
      .text("Powered by InvoiceFlow", 0, 70, { align: "right", width: doc.page.width - 40 });
    y = 112;
  } else if (layout === "classic") {
    doc.moveTo(40, 50).lineTo(doc.page.width - 40, 50).strokeColor(brand).lineWidth(2).stroke();
    doc.fillColor(ink).fontSize(20).font("Helvetica-Bold")
      .text(data.business?.name || "Your Company", 0, 60, { align: "center" });
    doc.fontSize(8.5).font("Helvetica").fillColor("#64748b")
      .text(data.business?.address || "", 0, 84, { align: "center" });
    doc.fontSize(16).font("Helvetica-Bold").fillColor(brand)
      .text(labels.invoice, 0, 106, { align: "center" });
    y = 140;
  } else if (layout === "spreadsheet") {
    doc.fillColor(ink).fontSize(18).font("Helvetica-Bold").text(labels.invoice, 40, 40);
    doc.fillColor(brand).fontSize(10).font("Helvetica").text(`#${data.invoiceNumber || "-"}`, 40, 64);
    y = 100;
  } else {
    // simple / blank / proforma / hourly / compact
    drawLogo(doc, data.business?.logoUrl, 40, 36, 56, 40);
    doc.fillColor(ink).fontSize(24).font("Helvetica-Bold").text(labels.invoice, 0, 40, { align: "right", width: doc.page.width - 40 });
    y = 100;
  }

  // ---------- PARTY INFO (FROM / BILL TO / SHIP TO) ----------
  if (layout === "zoho") {
    const x = 40;
    let leftY = y;
    doc.fontSize(9.5).font("Helvetica-Bold").fillColor(ink)
      .text(data.business?.name || "Your Company", x, leftY); leftY += 13;
    if (data.business?.address) {
      doc.fontSize(8.5).font("Helvetica").fillColor("#4b5563")
        .text(data.business.address, x, leftY, { width: 220 });
      leftY += doc.heightOfString(data.business.address, { width: 220 }) + 4;
    }
    if (data.business?.email) { doc.text(data.business.email, x, leftY); leftY += 11; }
    if (data.business?.phone) { doc.text(data.business.phone, x, leftY); leftY += 11; }

    leftY += 14;
    doc.fontSize(8.5).font("Helvetica-Bold").fillColor(brand).text(`${labels.billTo}:`, x, leftY); leftY += 13;
    doc.fontSize(9.5).font("Helvetica-Bold").fillColor(ink).text(data.client?.name || "-", x, leftY); leftY += 12;
    doc.fontSize(8.5).font("Helvetica").fillColor("#4b5563");
    if (data.client?.address) {
      doc.text(data.client.address, x, leftY, { width: 220 });
      leftY += doc.heightOfString(data.client.address, { width: 220 }) + 3;
    }
    if (data.client?.email) { doc.text(data.client.email, x, leftY); leftY += 11; }

    // Right meta box (Zoho style table)
    const metaX = doc.page.width - 230;
    let metaY = y;
    doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#64748b");
    doc.text("Invoice#", metaX, metaY); doc.text("Invoice Date", metaX + 70, metaY); doc.text("Due Date", metaX + 145, metaY);
    metaY += 12;
    doc.fontSize(9.5).fillColor(ink);
    doc.text(data.invoiceNumber || "-", metaX, metaY);
    doc.text(data.issueDate ? new Date(data.issueDate).toLocaleDateString() : "-", metaX + 70, metaY);
    doc.text(data.dueDate ? new Date(data.dueDate).toLocaleDateString() : "-", metaX + 145, metaY);
    y = Math.max(leftY, metaY + 24) + 8;
  } else {
    // Standard 3-column or 2-column party info
    const colW = (doc.page.width - 80) / 3;
    let leftY = y;
    doc.fontSize(8).font("Helvetica-Bold").fillColor("#64748b").text(labels.from, 40, leftY);
    doc.text(labels.billTo, 40 + colW, leftY);
    if (data.shipTo?.name || data.shipTo?.address) doc.text(labels.shipTo, 40 + colW * 2, leftY);
    leftY += 12;

    doc.fontSize(9.5).font("Helvetica-Bold").fillColor(ink);
    doc.text(data.business?.name || "-", 40, leftY, { width: colW - 10 });
    doc.text(data.client?.name || "-", 40 + colW, leftY, { width: colW - 10 });
    if (data.shipTo?.name) doc.text(data.shipTo.name, 40 + colW * 2, leftY, { width: colW - 10 });
    leftY += 13;

    doc.fontSize(8.5).font("Helvetica").fillColor("#4b5563");
    const bizAddr = [data.business?.address, data.business?.email, data.business?.phone].filter(Boolean).join("\n");
    const cliAddr = [data.client?.address, data.client?.email, data.client?.taxId ? `Tax ID: ${data.client.taxId}` : ""].filter(Boolean).join("\n");
    doc.text(bizAddr || "-", 40, leftY, { width: colW - 10 });
    doc.text(cliAddr || "-", 40 + colW, leftY, { width: colW - 10 });
    if (data.shipTo?.address) doc.text(data.shipTo.address, 40 + colW * 2, leftY, { width: colW - 10 });

    // Meta row below
    const metaY = leftY + 65;
    doc.fontSize(8).font("Helvetica-Bold").fillColor("#64748b");
    doc.text("DATE", 40, metaY);
    doc.text("TERMS", 160, metaY);
    doc.text("DUE DATE", 260, metaY);
    doc.text("PO NUMBER", 370, metaY);
    doc.text("AMOUNT", doc.page.width - 100, metaY, { width: 60, align: "right" });

    doc.fontSize(9).font("Helvetica").fillColor(ink);
    doc.text(data.issueDate ? new Date(data.issueDate).toLocaleDateString() : "-", 40, metaY + 12);
    doc.text(data.paymentTerms || "Net 14", 160, metaY + 12);
    doc.text(data.dueDate ? new Date(data.dueDate).toLocaleDateString() : "-", 260, metaY + 12);
    doc.text(data.poNumber || "-", 370, metaY + 12);
    doc.font("Helvetica-Bold").text(`${cur}${fmt(data.totals?.balanceDue)}`, doc.page.width - 140, metaY + 12, { width: 100, align: "right" });

    y = metaY + 36;
  }

  // ---------- TABLE ----------
  const isCompact = layout === "compact" || layout === "spreadsheet";
  const isGrid = layout === "spreadsheet";
  const isAccentHeader = layout !== "zoho" && layout !== "classic" && layout !== "blank";
  let tableEndY = drawTable(doc, data, cur, isAccentHeader ? brand : "#111827", ink, {
    compact: isCompact, grid: isGrid, accentHeader: isAccentHeader, startY: y
  });

  // ---------- TOTALS + NOTES ----------
  const totalsEndY = drawTotals(doc, data, cur, brand, ink, tableEndY);
  drawFooterNotes(doc, data, ink, totalsEndY);

  // Signature
  if (data.business?.signatureUrl) {
    drawLogo(doc, data.business.signatureUrl, doc.page.width - 160, doc.page.height - 120, 110, 50);
    doc.fontSize(8).fillColor("#64748b").text("Authorized Signature", doc.page.width - 160, doc.page.height - 65);
  }

  // Zoho-style "+ Add Payment Gateway" footer strip
  if (layout === "zoho") {
    const stripY = doc.page.height - 48;
    doc.rect(0, stripY, doc.page.width, 48).fill("#f8fafc");
    doc.fontSize(8.5).font("Helvetica").fillColor("#64748b")
      .text("Crafted with ease using InvoiceFlow  ·  Add payment gateway on invoices to get paid faster", 40, stripY + 18);
    if (data.paymentLink) {
      doc.fillColor(brand).font("Helvetica-Bold")
        .text(`Pay Online: ${data.paymentLink}`, 40, stripY + 30, { width: doc.page.width - 80 });
    }
  }

  doc.end();
}