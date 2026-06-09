const Scene = require('../models/Scene');

exports.getAll = async (req, res, next) => {
  try {
    const { projectId, status, episodeNumber } = req.query;
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (status) filter.status = status;
    if (episodeNumber) filter.episodeNumber = Number(episodeNumber);
    const scenes = await Scene.find(filter).sort({ episodeNumber: 1, sceneNumber: 1 });
    res.json(scenes);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const scene = await Scene.findById(req.params.id);
    if (!scene) return res.status(404).json({ error: '场次不存在' });
    res.json(scene);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const scene = await Scene.create(req.body);
    res.status(201).json(scene);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const scene = await Scene.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!scene) return res.status(404).json({ error: '场次不存在' });
    res.json(scene);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const scene = await Scene.findByIdAndDelete(req.params.id);
    if (!scene) return res.status(404).json({ error: '场次不存在' });
    res.json({ message: '已删除', id: req.params.id });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const scene = await Scene.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!scene) return res.status(404).json({ error: '场次不存在' });
    res.json(scene);
  } catch (err) { next(err); }
};

exports.updateRequirement = async (req, res, next) => {
  try {
    const { requirementIndex, status } = req.body;
    const scene = await Scene.findById(req.params.id);
    if (!scene) return res.status(404).json({ error: '场次不存在' });
    if (scene.requirements[requirementIndex]) {
      scene.requirements[requirementIndex].status = status;
      await scene.save();
    }
    res.json(scene);
  } catch (err) { next(err); }
};
