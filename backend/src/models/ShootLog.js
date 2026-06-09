const mongoose = require('mongoose');
const { Schema } = mongoose;

const takeSchema = new Schema({
  takeNumber: { type: Number, required: true },
  shotNumber: String,
  startTime: Date,
  endTime: Date,
  duration: Number,
  directorOpinion: { type: String, enum: ['ok', 'ng', 'hold', 'print'], default: 'hold' },
  scriptSupervisorOpinion: { type: String, enum: ['ok', 'ng', 'hold', 'print'], default: 'hold' },
  soundOpinion: { type: String, enum: ['ok', 'ng', 'hold', 'print'], default: 'hold' },
  cameraRoll: String,
  soundRoll: String,
  lenses: String,
  aperture: String,
  fps: Number,
  filter: String,
  notes: String,
  issues: [String],
  selected: { type: Boolean, default: false }
}, { _id: false });

const shootLogSchema = new Schema({
  callSheetId: { type: Schema.Types.ObjectId, ref: 'CallSheet', required: true, index: true },
  sceneId: { type: Schema.Types.ObjectId, ref: 'Scene', required: true, index: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  shotNumber: String,
  setupNumber: Number,
  takes: [takeSchema],
  bestTake: Number,
  actualStart: Date,
  actualEnd: Date,
  duration: Number,
  progress: {
    type: String,
    enum: ['not_started', 'setting_up', 'shooting', 'reviewing', 'completed', 'delayed', 'paused'],
    default: 'not_started',
    index: true
  },
  delayReason: String,
  delayDuration: Number,
  continuityNotes: String,
  weather: String,
  createdBy: String,
  approvedBy: String,
  approvedAt: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('ShootLog', shootLogSchema);
