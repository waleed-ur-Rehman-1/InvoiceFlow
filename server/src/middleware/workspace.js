import { Workspace } from "../models/Workspace.js";

export const requireWorkspace = async (req, res, next) => {
  const workspaceId = req.params.workspaceId || req.headers["x-workspace-id"];
  if (!workspaceId) return res.status(400).json({ error: "workspaceId required" });
  const ws = await Workspace.findById(workspaceId);
  if (!ws) return res.status(404).json({ error: "Workspace not found" });
  const member = ws.members.find(m => String(m.userId) === String(req.user.id));
  if (!member) return res.status(403).json({ error: "Not a workspace member" });
  req.workspace = ws;
  req.memberRole = member.role;
  next();
};