import { createRequire } from "module";
import { GoogleGenerativeAI } from "@google/generative-ai";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse/lib/pdf-parse.js");

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const genAI = GEMINI_KEY ? new GoogleGenerativeAI(GEMINI_KEY) : null;

// Primary from .env, then known-valid fallbacks in order of preference.
// If one 404s (model retired / not enabled on this key), the next is tried automatically.
const MODEL_CHAIN = [
  process.env.GEMINI_MODEL,
  "gemini-4-hydrogen",
  "gemini-3.7-flash",
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-3.6-flash"
].filter(Boolean);

const SCHEMA_PROMPT = `You are an invoice data extraction engine. Extract structured invoice data from the input.
Return ONLY valid JSON in exactly this shape (no commentary, no markdown fences):

{
  "invoiceNumber": string,
  "issueDate": string (YYYY-MM-DD) or null,
  "dueDate": string (YYYY-MM-DD) or null,
  "paymentTerms": string or null,
  "poNumber": string or null,
  "currency": string (3-letter ISO, e.g. USD, EUR, GBP, INR, PKR, AED, SAR),
  "business": {
    "name": string, "email": string, "phone": string,
    "address": string, "taxId": string
  },
  "client": {
    "name": string, "email": string, "address": string, "taxId": string
  },
  "lines": [
    { "description": string, "quantity": number, "unitPrice": number, "taxRate": number or null }
  ],
  "discount": number,
  "taxRate": number (percent, e.g. 12 for 12%),
  "shipping": number,
  "amountPaid": number,
  "notes": string,
  "terms": string,
  "bankDetails": string,
  "paymentLink": string,
  "confidence": { "overall": number (0-1), "invoiceNumber": number, "dates": number, "client": number, "lines": number, "totals": number }
}

Rules:
- Use null or "" for fields you cannot find. Do NOT invent values.
- Detect currency from symbols: ₹ → INR, ₨ → PKR, $ → USD, € → EUR, £ → GBP, د.إ → AED, ﷼ → SAR.
- If total tax is shown as a percentage, set taxRate. If item-level tax, set per-line taxRate.
- Dates must be ISO YYYY-MM-DD. If year is missing, infer from context (usually current year).
- "business" is the issuer (FROM), "client" is the recipient (BILL TO).
- For line items, if quantity or unitPrice is not shown but amount is, use quantity=1 and unitPrice=amount.`;

function stripJsonFences(text) {
  if (!text) return "";
  let t = text.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
  }
  return t;
}

function isModelNotFound(err) {
  const m = (err?.message || "").toLowerCase();
  return (
    m.includes("not found") ||
    m.includes("404") ||
    m.includes("is not supported for generatecontent")
  );
}

async function callGeminiText(text) {
  if (!genAI) return { parsed: null, model: null };
  const tried = [];
  for (const modelName of MODEL_CHAIN) {
    if (tried.includes(modelName)) continue;
    tried.push(modelName);
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0
        }
      });
      const res = await model.generateContent([
        { text: SCHEMA_PROMPT },
        { text: `Invoice text:\n\n${text.slice(0, 14000)}` }
      ]);
      const raw = res.response?.text?.() || "";
      const parsed = JSON.parse(stripJsonFences(raw));
      return { parsed, model: modelName };
    } catch (err) {
      console.warn(`[scan] model "${modelName}" failed: ${err.message}`);
      if (isModelNotFound(err)) continue; // try the next model in the chain
      return { parsed: null, model: null }; // quota / safety / network — don't retry
    }
  }
  console.error(`[scan] all models failed. Tried: ${tried.join(", ")}`);
  return { parsed: null, model: null };
}

async function callGeminiImage(buffer, mimetype) {
  if (!genAI) return { parsed: null, model: null };
  const tried = [];
  for (const modelName of MODEL_CHAIN) {
    if (tried.includes(modelName)) continue;
    tried.push(modelName);
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0
        }
      });
      const res = await model.generateContent([
        { text: SCHEMA_PROMPT + "\n\nExtract invoice data from this image." },
        {
          inlineData: {
            data: buffer.toString("base64"),
            mimeType: mimetype
          }
        }
      ]);
      const raw = res.response?.text?.() || "";
      const parsed = JSON.parse(stripJsonFences(raw));
      return { parsed, model: modelName };
    } catch (err) {
      console.warn(`[scan] vision model "${modelName}" failed: ${err.message}`);
      if (isModelNotFound(err)) continue;
      return { parsed: null, model: null };
    }
  }
  return { parsed: null, model: null };
}

// Fallback when no AI key — pulls common fields from raw text
function extractRegex(text) {
  const out = {
    invoiceNumber: null, issueDate: null, dueDate: null,
    paymentTerms: null, poNumber: null, currency: "USD",
    business: { name: "", email: "", phone: "", address: "", taxId: "" },
    client: { name: "", email: "", address: "", taxId: "" },
    lines: [], discount: 0, taxRate: 0, shipping: 0, amountPaid: 0,
    notes: "", terms: "", bankDetails: "", paymentLink: ""
  };

  const invMatch = text.match(/(?:invoice|inv|bill)[#\s:.-]{0,3}([A-Z0-9][A-Z0-9\-_/]{1,24})/i);
  if (invMatch) out.invoiceNumber = invMatch[1];

  const emailRe = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
  const emails = [...text.matchAll(emailRe)].map(m => m[0]);
  if (emails[0]) out.business.email = emails[0];
  if (emails[1]) out.client.email = emails[1];

  const phoneRe = /(?:\+?[\d][\d\s().\-]{7,}\d)/g;
  const phones = [...text.matchAll(phoneRe)].map(m => m[0].trim());
  if (phones[0]) out.business.phone = phones[0];

  const dateRe = /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})\b/g;
  const dates = [...text.matchAll(dateRe)].map(m => m[0]);
  if (dates[0]) out.issueDate = dates[0];
  if (dates[1]) out.dueDate = dates[1];

  const totals = [...text.matchAll(/(sub\s*total|total|balance\s*due|amount\s*due)[^\d]{0,15}([0-9,]+\.?\d*)/gi)];
  totals.forEach(m => {
    const key = m[1].toLowerCase().replace(/\s+/g, "");
    const val = parseFloat(m[2].replace(/,/g, ""));
    if (key.includes("subtotal")) out._extractedSubtotal = val;
    else if (key.includes("balance") || key.includes("amountdue") || key === "total") {
      out._extractedTotal = val;
    }
  });

  const taxMatch = text.match(/tax[^\d%]{0,15}([0-9.]+)\s*%/i);
  if (taxMatch) out.taxRate = parseFloat(taxMatch[1]);

  if (text.includes("₹") || /\bINR\b/.test(text)) out.currency = "INR";
  else if (text.includes("₨") || /\bPKR\b/.test(text)) out.currency = "PKR";
  else if (text.includes("€") || /\bEUR\b/.test(text)) out.currency = "EUR";
  else if (text.includes("£") || /\bGBP\b/.test(text)) out.currency = "GBP";
  else if (text.includes("د.إ") || /\bAED\b/.test(text)) out.currency = "AED";
  else if (text.includes("﷼") || /\bSAR\b/.test(text)) out.currency = "SAR";

  const linkMatch = text.match(/https?:\/\/[^\s)]+/);
  if (linkMatch) out.paymentLink = linkMatch[0];

  return out;
}

function normalize(x) {
  const s = v => (v == null ? "" : String(v).trim());
  const n = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const d = v => {
    if (!v) return "";
    try {
      const dt = new Date(v);
      return isNaN(dt.getTime()) ? "" : dt.toISOString().slice(0, 10);
    } catch { return ""; }
  };

  const biz = x.business || {};
  const cli = x.client || {};
  const cur = (s(x.currency) || "USD").toUpperCase().slice(0, 3);

  const lines = Array.isArray(x.lines)
    ? x.lines.map(l => ({
        description: s(l.description),
        quantity: n(l.quantity) || 1,
        unitPrice: n(l.unitPrice),
        taxRate: l.taxRate == null ? null : n(l.taxRate)
      })).filter(l => l.description || l.unitPrice)
    : [];

  return {
    invoiceNumber: s(x.invoiceNumber),
    issueDate: d(x.issueDate),
    dueDate: d(x.dueDate),
    paymentTerms: s(x.paymentTerms) || "Net 14",
    poNumber: s(x.poNumber),
    currency: cur,
    business: {
      name: s(biz.name), email: s(biz.email), phone: s(biz.phone),
      address: s(biz.address), taxId: s(biz.taxId)
    },
    client: {
      name: s(cli.name), email: s(cli.email),
      address: s(cli.address), taxId: s(cli.taxId)
    },
    lines,
    discount: n(x.discount),
    taxRate: n(x.taxRate),
    shipping: n(x.shipping),
    amountPaid: n(x.amountPaid),
    notes: s(x.notes),
    terms: s(x.terms),
    bankDetails: s(x.bankDetails),
    paymentLink: s(x.paymentLink),
    _extractedTotal: x._extractedTotal ?? x.total ?? null,
    _extractedSubtotal: x._extractedSubtotal ?? x.subtotal ?? null,
    confidence: x.confidence || null
  };
}

function countRecognized(d) {
  let n = 0;
  if (d.invoiceNumber) n++;
  if (d.issueDate) n++;
  if (d.dueDate) n++;
  if (d.currency && d.currency !== "USD") n++;
  if (d.business?.name) n++;
  if (d.business?.email) n++;
  if (d.client?.name) n++;
  if (d.client?.email) n++;
  if (d.lines?.length) n += Math.min(d.lines.length, 5);
  if (d._extractedTotal) n++;
  if (d.taxRate) n++;
  if (d.bankDetails) n++;
  if (d.paymentLink) n++;
  return n;
}

export const scanInvoice = async (req, res) => {
  const started = Date.now();
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const { buffer, mimetype, originalname } = req.file;
    const lower = originalname.toLowerCase();
    let rawText = "";
    let extracted = null;
    let method = "regex";
    let usedModel = null;

    const isPdf = mimetype === "application/pdf" || lower.endsWith(".pdf");
    const isDocx =
      mimetype.includes("wordprocessingml") ||
      mimetype === "application/msword" ||
      lower.endsWith(".docx") || lower.endsWith(".doc");
    const isImage = mimetype.startsWith("image/");

    if (isPdf) {
      let parsed;
      try {
        parsed = await pdfParse(buffer);
      } catch (err) {
        return res.status(422).json({
          error: "PDF could not be read — the file may be encrypted or corrupted.",
          hint: "Try saving as a new PDF or upload a screenshot instead."
        });
      }
      rawText = (parsed.text || "").trim();
      if (rawText.length < 30) {
        return res.status(422).json({
          error: "This PDF has no selectable text (likely a scanned image).",
          hint: "Upload a PNG/JPG screenshot instead — Gemini vision will read it."
        });
      }
      const result = await callGeminiText(rawText);
      extracted = result?.parsed || null;
      usedModel = result?.model || null;
      method = extracted ? "gemini-text" : "regex";
    } else if (isDocx) {
      const out = await mammoth.extractRawText({ buffer });
      rawText = (out.value || "").trim();
      if (rawText.length < 30) {
        return res.status(422).json({ error: "Word document appears empty." });
      }
      const result = await callGeminiText(rawText);
      extracted = result?.parsed || null;
      usedModel = result?.model || null;
      method = extracted ? "gemini-text" : "regex";
    } else if (isImage) {
      if (!genAI) {
        return res.status(422).json({
          error: "Image scanning requires Gemini to be configured.",
          hint: "Add GEMINI_API_KEY to server/.env, or upload a PDF/Word file instead."
        });
      }
      const result = await callGeminiImage(buffer, mimetype);
      extracted = result?.parsed || null;
      usedModel = result?.model || null;
      if (!extracted) {
        return res.status(500).json({
          error: "Gemini vision could not read this image.",
          hint: `No model in the chain worked. Check /api/scan-invoice/models to see what your key allows, then set GEMINI_MODEL in server/.env.`
        });
      }
      method = "gemini-vision";
    } else {
      return res.status(415).json({
        error: "Unsupported file type. Upload PDF, Word (.docx), or an image."
      });
    }

    if (!extracted) extracted = extractRegex(rawText);

    const data = normalize(extracted);
    const processingMs = Date.now() - started;

    res.json({
      data,
      meta: {
        method,
        usedAI: method.startsWith("gemini"),
        model: usedModel,
        fileName: originalname,
        fileType: mimetype,
        textLength: rawText.length,
        processingMs,
        fieldsRecognized: countRecognized(data),
        fileSizeBytes: buffer.length
      }
    });
  } catch (err) {
    console.error("[scan] fatal:", err);
    res.status(500).json({ error: err.message || "Scan failed" });
  }
};