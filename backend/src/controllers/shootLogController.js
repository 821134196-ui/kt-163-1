const ShootLog = require('../models/ShootLog');
const Scene = require('../models/Scene');

exports.getAll = async (req, res, next) => {
  try {
    const { projectId, callSheetId, sceneId, progress } = req.query;
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (callSheetId) filter.callSheetId = callSheetId;
    if (sceneId) filter.sceneId = sceneId;
    if (progress) filter.progress = progress;
    const shootLogs = await ShootLog.find(filter).sort({ createdAt: -1 });
    res.json(shootLogs);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const shootLog = await ShootLog.findById(req.params.id)
      .populate('sceneId', 'sceneNumber title status')
      .populate('callSheetId', 'shootDate dayNumber title');
    if (!shootLog) return res.status(404).json({ error: '场记不存在' });
    res.json(shootLog);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const shootLog = await ShootLog.create(req.body);
    res.status(201).json(shootLog);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const shootLog = await ShootLog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!shootLog) return res.status(404).json({ error: '场记不存在' });
    res.json(shootLog);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const shootLog = await ShootLog.findByIdAndDelete(req.params.id);
    if (!shootLog) return res.status(404).json({ error: '场记不存在' });
    res.json({ message: '已删除', id: req.params.id });
  } catch (err) { next(err); }
};

exports.addTake = async (req, res, next) => {
  try {
    const shootLog = await ShootLog.findById(req.params.id);
    if (!shootLog) return res.status(404).json({ error: '场记不存在' });
    const takeNumber = shootLog.takes.length + 1;
    shootLog.takes.push({ ...req.body, takeNumber });
    await shootLog.save();
    if (shootLog.sceneId) {
      await Scene.findByIdAndUpdate(shootLog.sceneId, {
        $inc: { completedTakes: 1 }
      });
    }
    res.json(shootLog);
  } catch (err) { next(err); }
};

exports.updateTake = async (req, res, next) => {
  try {
    const { takeIndex, ...update } = req.body;
    const shootLog = await ShootLog.findById(req.params.id);
    if (!shootLog) return res.status(404).json({ error: '场记不存在' });
    if (shootLog.takes[takeIndex]) {
      Object.assign(shootLog.takes[takeIndex], update);
      await shootLog.save();
    }
    res.json(shootLog);
  } catch (err) { next(err); }
};

exports.setBestTake = async (req, res, next) => {
  try {
    const { takeNumber } = req.body;
    const shootLog = await ShootLog.findById(req.params.id);
    if (!shootLog) return res.status(404).json({ error: '场记不存在' });
    shootLog.bestTake = takeNumber;
    shootLog.takes.forEach((t, idx) => {
      shootLog.takes[idx].selected = t.takeNumber === takeNumber;
    });
    await shootLog.save();
    res.json(shootLog);
  } catch (err) { next(err); }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const { progress, delayReason, delayDuration } = req.body;
    const shootLog = await ShootLog.findByIdAndUpdate(
      req.params.id,
      { progress, delayReason, delayDuration },
      { new: true, runValidators: true }
    );
    if (!shootLog) return res.status(404).json({ error: '场记不存在' });
    res.json(shootLog);
  } catch (err) { next(err); }
};
