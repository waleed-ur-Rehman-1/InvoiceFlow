import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireWorkspace } from "../middleware/workspace.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/reminder.controller.js";
const r = Router();
r.post("/generate", asyncWrap(c.generate));   // public-friendly
r.use(requireAuth, requireWorkspace);
r.post("/send", asyncWrap(c.send));
r.post("/schedule", asyncWrap(c.schedule));
r.get("/logs", asyncWrap(c.logs));
export default r;