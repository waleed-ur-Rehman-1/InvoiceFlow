import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/policy.controller.js";

const r = Router();
r.get("/", asyncWrap(c.list));
r.get("/:slug", asyncWrap(c.get));
r.put("/:slug", requireAuth, requireAdmin, asyncWrap(c.upsert));
export default r;