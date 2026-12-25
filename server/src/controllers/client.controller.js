import { Client } from "../models/Client.js";
export const list = async (req, res) =>
  res.json(await Client.find({ workspaceId: req.workspace._id }).sort({ name: 1 }));
export const get = async (req, res) =>
  res.json(await Client.findOne({ _id: req.params.id, workspaceId: req.workspace._id }));
export const create = async (req, res) =>
  res.json(await Client.create({ ...req.body, workspaceId: req.workspace._id }));
export const update = async (req, res) => {
  const doc = await Client.findOneAndUpdate(
    { _id: req.params.id, workspaceId: req.workspace._id },
    req.body, { new: true });
  res.json(doc);
};
export const remove = async (req, res) => {
  await Client.deleteOne({ _id: req.params.id, workspaceId: req.workspace._id });
  res.json({ ok: true });
};