import { Template } from "../models/Template.js";
import { DEFAULT_TEMPLATES, substituteTemplate } from "../services/templateGen.js";

export const list = async (req, res) => {
  const custom = req.workspace
    ? await Template.find({ workspaceId: req.workspace._id })
    : [];
  res.json([...DEFAULT_TEMPLATES, ...custom]);
};

export const render = async (req, res) => {
  res.json({ content: substituteTemplate(req.body.content, req.body.context || {}) });
};

export const create = async (req, res) =>
  res.json(await Template.create({ ...req.body, workspaceId: req.workspace._id, isCustom: true }));

export const remove = async (req, res) => {
  await Template.deleteOne({ _id: req.params.id, workspaceId: req.workspace._id });
  res.json({ ok: true });
};