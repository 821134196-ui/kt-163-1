const Notification = require('../models/Notification');

exports.getAll = async (req, res, next) => {
  try {
    const { projectId, type, priority, read } = req.query;
    const filter = {};
    if (projectId) filter.projectId = projectId;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json(notifications);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ error: '通知不存在' });
    res.json(notification);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const notification = await Notification.create(req.body);
    res.status(201).json(notification);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!notification) return res.status(404).json({ error: '通知不存在' });
    res.json(notification);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) return res.status(404).json({ error: '通知不存在' });
    res.json({ message: '已删除', id: req.params.id });
  } catch (err) { next(err); }
};

exports.markRead = async (req, res, next) => {
  try {
    const { recipientName } = req.body;
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ error: '通知不存在' });
    notification.recipients.forEach(r => {
      if (r.name === recipientName) {
        r.read = true;
        r.readAt = new Date();
      }
    });
    await notification.save();
    res.json(notification);
  } catch (err) { next(err); }
};

exports.send = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { sentAt: new Date() },
      { new: true }
    );
    if (!notification) return res.status(404).json({ error: '通知不存在' });
    res.json(notification);
  } catch (err) { next(err); }
};
