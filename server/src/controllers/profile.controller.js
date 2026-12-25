import { Workspace } from "../models/Workspace.js";

const MAX_LOGO_BYTES = 300 * 1024; // 300 KB base64 ~= 400KB stored

export const get = async (req, res) => res.json(req.workspace);

export const update = async (req, res) => {
  const patch = { ...req.body };

  if (patch.logoUrl) {
    if (typeof patch.logoUrl !== "string" || !patch.logoUrl.startsWith("data:image/")) {
      return res.status(400).json({ error: "Logo must be a data:image/... URL" });
    }
    if (patch.logoUrl.length > MAX_LOGO_BYTES) {
      return res.status(400).json({ error: "Logo too large (max ~300KB)" });
    }
  }

  if (patch.brandColor && !/^#[0-9a-fA-F]{6}$/.test(patch.brandColor)) {
    return res.status(400).json({ error: "brandColor must be hex like #2563eb" });
  }

  const merged = { ...req.workspace.business.toObject?.() ?? req.workspace.business, ...patch };
  const ws = await Workspace.findByIdAndUpdate(
    req.workspace._id,
    { business: merged },
    { new: true }
  );
  res.json(ws);
};