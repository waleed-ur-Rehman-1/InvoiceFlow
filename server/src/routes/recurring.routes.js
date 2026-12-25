import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireWorkspace } from "../middleware/workspace.js";
import { requirePro } from "../middleware/entitlement.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/recurring.controller.js";

const r = Router();
r.use(requireAuth, requireWorkspace, requirePro("recurringInvoices"));
r.get("/", asyncWrap(c.list));
r.post("/", asyncWrap(c.create));
r.put("/:id", asyncWrap(c.update));
r.post("/:id/toggle", asyncWrap(c.toggle));
r.delete("/:id", asyncWrap(c.remove));
export default r;