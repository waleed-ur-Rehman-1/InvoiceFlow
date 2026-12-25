import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/faq.controller.js";

const r = Router();
r.get("/", asyncWrap(c.list));
r.post("/", requireAuth, requireAdmin, asyncWrap(c.create));
r.put("/:id", requireAuth, requireAdmin, asyncWrap(c.update));
r.delete("/:id", requireAuth, requireAdmin, asyncWrap(c.remove));
export default r;