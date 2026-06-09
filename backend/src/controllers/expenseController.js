const Expense = require('../models/Expense');
const Project = require('../models/Project');

exports.getAll = async (req, res, next) => {
  try {
    const { projectId, category, status, dateFrom, dateTo } = req.query;
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }
    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ error: '费用记录不存在' });
    res.json(expense);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const expense = await Expense.create(req.body);
    res.status(201).json(expense);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ error: '费用记录不存在' });
    res.json(expense);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ error: '费用记录不存在' });
    res.json({ message: '已删除', id: req.params.id });
  } catch (err) { next(err); }
};

exports.approve = async (req, res, next) => {
  try {
    const { approvedBy } = req.body;
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', approvedBy, approvedAt: new Date() },
      { new: true }
    );
    if (!expense) return res.status(404).json({ error: '费用记录不存在' });
    if (expense.projectId) {
      await Project.findByIdAndUpdate(expense.projectId, {
        $inc: { 'budget.used': expense.amount }
      });
    }
    res.json(expense);
  } catch (err) { next(err); }
};

exports.reject = async (req, res, next) => {
  try {
    const { rejectionReason, approvedBy } = req.body;
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', rejectionReason, approvedBy, approvedAt: new Date() },
      { new: true }
    );
    if (!expense) return res.status(404).json({ error: '费用记录不存在' });
    res.json(expense);
  } catch (err) { next(err); }
};

exports.markPaid = async (req, res, next) => {
  try {
    const { paymentMethod } = req.body;
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { status: 'paid', paymentMethod, paidAt: new Date() },
      { new: true }
    );
    if (!expense) return res.status(404).json({ error: '费用记录不存在' });
    res.json(expense);
  } catch (err) { next(err); }
};

exports.getSummary = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    const filter = projectId ? { projectId } : {};
    const expenses = await Expense.find(filter);
    const byCategory = {};
    const byStatus = {};
    let total = 0;
    expenses.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
      byStatus[e.status] = (byStatus[e.status] || 0) + e.amount;
      if (e.status === 'approved' || e.status === 'paid') total += e.amount;
    });
    res.json({ total, byCategory, byStatus, count: expenses.length });
  } catch (err) { next(err); }
};
