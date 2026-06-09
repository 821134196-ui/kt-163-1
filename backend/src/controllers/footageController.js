const Footage = require('../models/Footage');

exports.getAll = async (req, res, next) => {
  try {
    const { projectId, sceneId, shootLogId, status, isRoughCut } = req.query;
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (sceneId) filter.sceneId = sceneId;
    if (shootLogId) filter.shootLogId = shootLogId;
    if (status) filter.status = status;
    if (isRoughCut !== undefined) filter.isRoughCut = isRoughCut === 'true';
    const footage = await Footage.find(filter).sort({ createdAt: -1 });
    res.json(footage);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const footage = await Footage.findById(req.params.id);
    if (!footage) return res.status(404).json({ error: '素材不存在' });
    res.json(footage);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const footage = await Footage.create({ ...req.body, status: 'ready' });
    res.status(201).json(footage);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const footage = await Footage.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!footage) return res.status(404).json({ error: '素材不存在' });
    res.json(footage);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const footage = await Footage.findByIdAndDelete(req.params.id);
    if (!footage) return res.status(404).json({ error: '素材不存在' });
    res.json({ message: '已删除', id: req.params.id });
  } catch (err) { next(err); }
};

exports.addReviewNote = async (req, res, next) => {
  try {
    const footage = await Footage.findById(req.params.id);
    if (!footage) return res.status(404).json({ error: '素材不存在' });
    footage.reviewNotes.push(req.body);
    await footage.save();
    res.json(footage);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const footage = await Footage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!footage) return res.status(404).json({ error: '素材不存在' });
    res.json(footage);
  } catch (err) { next(err); }
};
