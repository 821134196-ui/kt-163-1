const mongoose = require('mongoose');
const { Schema } = mongoose;

const reviewNoteSchema = new Schema({
  reviewer: String,
  role: String,
  comment: String,
  timestamp: String,
  rating: { type: Number, min: 1, max: 5 },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const clipTagSchema = new Schema({
  takeNumber: Number,
  shotNumber: String,
  label: String,
  color: String,
  inPoint: String,
  outPoint: String,
  notes: String
}, { _id: false });

const footageSchema = new Schema({
  shootLogId: { type: Schema.Types.ObjectId, ref: 'ShootLog', index: true },
  sceneId: { type: Schema.Types.ObjectId, ref: 'Scene', required: true, index: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  fileName: { type: String, required: true },
  fileType: { type: String, enum: ['video', 'audio', 'image', 'document', 'other'] },
  storageUrl: String,
  thumbnailUrl: String,
  resolution: String,
  codec: String,
  duration: Number,
  fileSize: Number,
  takeNumber: Number,
  shotNumber: String,
  cameraRoll: String,
  soundRoll: String,
  tags: [String],
  clipTags: [clipTagSchema],
  description: String,
  version: { type: Number, default: 1 },
  versionLabel: String,
  isRoughCut: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['uploading', 'processing', 'ready', 'reviewing', 'approved', 'rejected', 'archived'],
    default: 'uploading',
    index: true
  },
  reviewNotes: [reviewNoteSchema],
  uploadedBy: String,
  uploadedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('Footage', footageSchema);
