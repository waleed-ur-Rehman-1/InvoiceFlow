import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireWorkspace } from "../middleware/workspace.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/tracker.controller.js";

const r = Router();
r.use(requireAuth, requireWorkspace);
r.get("/stats", asyncWrap(c.stats));
r.get("/overdue", asyncWrap(c.overdue));
r.get("/aging", asyncWrap(c.aging));
r.get("/export.csv", asyncWrap(c.exportCsv));
export default r;