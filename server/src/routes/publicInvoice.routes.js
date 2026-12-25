import { Router } from "express";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/publicInvoice.controller.js";
const r = Router();
r.post("/generate", asyncWrap(c.generatePublic));
export default r;