const CallSheet = require('../models/CallSheet');

exports.getAll = async (req, res, next) => {
  try {
    const { projectId, status, dateFrom, dateTo } = req.query;
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (status) filter.status = status;
    if (dateFrom || dateTo) {
      filter.shootDate = {};
      if (dateFrom) filter.shootDate.$gte = new Date(dateFrom);
      if (dateTo) filter.shootDate.$lte = new Date(dateTo);
    }
    const callSheets = await CallSheet.find(filter)
      .populate('scenes.sceneId', 'sceneNumber title status')
      .sort({ shootDate: -1 });
    res.json(callSheets);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const callSheet = await CallSheet.findById(req.params.id)
      .populate('scenes.sceneId', 'sceneNumber title status requirements characters');
    if (!callSheet) return res.status(404).json({ error: '通告单不存在' });
    res.json(callSheet);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const callSheet = await CallSheet.create(req.body);
    res.status(201).json(callSheet);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const callSheet = await CallSheet.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!callSheet) return res.status(404).json({ error: '通告单不存在' });
    res.json(callSheet);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const callSheet = await CallSheet.findByIdAndDelete(req.params.id);
    if (!callSheet) return res.status(404).json({ error: '通告单不存在' });
    res.json({ message: '已删除', id: req.params.id });
  } catch (err) { next(err); }
};

exports.publish = async (req, res, next) => {
  try {
    const callSheet = await CallSheet.findByIdAndUpdate(
      req.params.id,
      { status: 'published', publishedAt: new Date() },
      { new: true }
    );
    if (!callSheet) return res.status(404).json({ error: '通告单不存在' });
    res.json(callSheet);
  } catch (err) { next(err); }
};
