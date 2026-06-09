const Project = require('../models/Project');
const CallSheet = require('../models/CallSheet');
const Scene = require('../models/Scene');
const Expense = require('../models/Expense');

exports.getAll = async (req, res, next) => {
  try {
    const { status, stage, type } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (stage) filter.stage = stage;
    if (type) filter.type = type;
    const projects = await Project.find(filter).sort({ updatedAt: -1 });
    res.json(projects);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: '项目不存在' });
    res.json(project);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const project = await Project.create(req.body);
    res.status(201).json(project);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ error: '项目不存在' });
    res.json(project);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ error: '项目不存在' });
    res.json({ message: '已删除', id: req.params.id });
  } catch (err) { next(err); }
};

exports.getDashboard = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const [
      callSheets,
      scenes,
      completedScenes,
      expenses
    ] = await Promise.all([
      CallSheet.find({ projectId }).sort({ shootDate: 1 }),
      Scene.countDocuments({ projectId }),
      Scene.countDocuments({ projectId, status: 'completed' }),
      Expense.find({ projectId, status: { $in: ['approved', 'paid'] } })
    ]);

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const upcomingCallSheets = callSheets.filter(
      cs => new Date(cs.shootDate) >= new Date(new Date().setHours(0, 0, 0, 0))
    ).slice(0, 5);

    res.json({
      totalScenes: scenes,
      completedScenes,
      progressPercent: scenes > 0 ? Math.round((completedScenes / scenes) * 100) : 0,
      totalCallSheets: callSheets.length,
      totalSpent,
      upcomingCallSheets
    });
  } catch (err) { next(err); }
};
