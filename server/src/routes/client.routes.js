import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireWorkspace } from "../middleware/workspace.js";
import { enforceClientLimit } from "../middleware/entitlement.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/client.controller.js";

const r = Router();
r.use(requireAuth, requireWorkspace);
r.get("/", asyncWrap(c.list));
r.get("/:id", asyncWrap(c.get));
r.post("/", enforceClientLimit, asyncWrap(c.create));
r.put("/:id", asyncWrap(c.update));
r.delete("/:id", asyncWrap(c.remove));
export default r;