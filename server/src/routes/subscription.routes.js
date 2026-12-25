import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/subscription.controller.js";

const r = Router();

r.get("/plans", asyncWrap(c.plans));
r.get("/", requireAuth, asyncWrap(c.get));
r.post("/checkout", requireAuth, asyncWrap(c.checkout));
r.post("/portal", requireAuth, asyncWrap(c.portal));
r.get("/verify", requireAuth, asyncWrap(c.verifySession));
// webhook is mounted separately with raw body in server.js

export default r;