import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { asyncWrap } from "../middleware/error.js";
import * as c from "../controllers/admin.controller.js";

const r = Router();
r.use(requireAuth, requireAdmin);

r.get("/overview", asyncWrap(c.overview));

r.get("/users", asyncWrap(c.users));
r.post("/users/:id/suspend", asyncWrap(c.userSuspend));
r.post("/users/:id/role", asyncWrap(c.userRole));

r.get("/subscriptions", asyncWrap(c.subscriptions));
r.put("/subscriptions/:userId", asyncWrap(c.subscriptionUpdate));

r.get("/blog", asyncWrap(c.blogList));
r.post("/blog", asyncWrap(c.blogCreate));
r.put("/blog/:id", asyncWrap(c.blogUpdate));
r.delete("/blog/:id", asyncWrap(c.blogDelete));

r.get("/faqs", asyncWrap(c.faqList));
r.post("/faqs", asyncWrap(c.faqCreate));
r.put("/faqs/:id", asyncWrap(c.faqUpdate));
r.delete("/faqs/:id", asyncWrap(c.faqDelete));

r.get("/seo", asyncWrap(c.seoList));
r.post("/seo", asyncWrap(c.seoCreate));
r.put("/seo/:id", asyncWrap(c.seoUpdate));
r.delete("/seo/:id", asyncWrap(c.seoDelete));

r.get("/policies", asyncWrap(c.policiesList));
r.put("/policies/:slug", asyncWrap(c.policyUpdate));

r.get("/config", asyncWrap(c.getConfig));
r.put("/config", asyncWrap(c.updateConfig));

r.get("/jobs/failed", asyncWrap(c.failedJobs));

export default r;