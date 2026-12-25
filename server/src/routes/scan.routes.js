import { Router } from "express";
import multer from "multer";
import { asyncWrap } from "../middleware/error.js";
import { scanInvoice } from "../controllers/scan.controller.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/png", "image/jpeg", "image/jpg", "image/webp"
    ];
    const isAllowed =
      allowed.includes(file.mimetype) ||
      /\.(pdf|docx?|png|jpe?g|webp)$/i.test(file.originalname);
    if (isAllowed) cb(null, true);
    else cb(new Error("Unsupported file type"));
  }
});

const r = Router();

// Diagnostic — lists every model your GEMINI_API_KEY can call
r.get("/models", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ error: "GEMINI_API_KEY not set in server/.env" });
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok) {
      return res.status(resp.status).json({
        error: data?.error?.message || `Gemini API returned ${resp.status}`
      });
    }
    const usable = (data.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map(m => ({
        name: (m.name || "").replace(/^models\//, ""),
        displayName: m.displayName,
        inputTokenLimit: m.inputTokenLimit,
        vision: /vision|flash|pro/i.test(m.name || "")
      }));
    res.json({
      configured: process.env.GEMINI_MODEL || null,
      count: usable.length,
      models: usable
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public — guests can try the scanner
r.post("/", upload.single("file"), asyncWrap(scanInvoice));

export default r;