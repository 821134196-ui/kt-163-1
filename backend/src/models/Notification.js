const mongoose = require('mongoose');
const { Schema } = mongoose;

const notificationSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
  callSheetId: { type: Schema.Types.ObjectId, ref: 'CallSheet', index: true },
  type: {
    type: String,
    required: true,
    enum: [
      'callsheet_published',
      'callsheet_updated',
      'callsheet_cancelled',
      'scene_status_changed',
      'shoot_delay',
      'expense_submitted',
      'expense_approved',
      'expense_rejected',
      'footage_uploaded',
      'footage_reviewed',
      'tomorrow_preview',
      'custom'
    ],
    index: true
  },
  title: { type: String, required: true },
  content: String,
  recipients: [{
    name: String,
    role: String,
    read: { type: Boolean, default: false },
    readAt: Date
  }],
  priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
  scheduledAt: Date,
  sentAt: Date,
  createdBy: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
