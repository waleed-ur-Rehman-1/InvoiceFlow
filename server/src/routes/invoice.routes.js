import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireWorkspace } from "../middleware/workspace.js";
import { enforceMonthlyInvoiceLimit } from "../middleware/entitlement.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/invoice.controller.js";

const r = Router();
r.use(requireAuth, requireWorkspace);
r.get("/", asyncWrap(c.list));
r.get("/:id", asyncWrap(c.get));
r.post("/", enforceMonthlyInvoiceLimit, asyncWrap(c.create));
r.put("/:id", asyncWrap(c.update));
r.delete("/:id", asyncWrap(c.remove));
r.post("/:id/duplicate", asyncWrap(c.duplicate));
r.post("/:id/mark-paid", asyncWrap(c.markPaid));
r.post("/:id/share", asyncWrap(c.share));
export default r;