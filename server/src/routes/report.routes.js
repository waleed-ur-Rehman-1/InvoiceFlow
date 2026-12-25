import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireWorkspace } from "../middleware/workspace.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/report.controller.js";
const r = Router();
r.use(requireAuth, requireWorkspace);
r.get("/summary", asyncWrap(c.summary));
export default r;