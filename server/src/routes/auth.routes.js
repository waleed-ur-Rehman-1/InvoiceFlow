import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/auth.controller.js";

const r = Router();
r.post("/register", asyncWrap(c.register));
r.post("/login", asyncWrap(c.login));
r.post("/refresh", asyncWrap(c.refresh));
r.post("/forgot-password", asyncWrap(c.forgot));
r.post("/reset-password", asyncWrap(c.reset));
r.get("/me", requireAuth, asyncWrap(c.me));
export default r;