const mongoose = require('mongoose');
const { Schema } = mongoose;

const shotSchema = new Schema({
  shotNumber: { type: String, required: true },
  size: { type: String, enum: ['ECU', 'CU', 'MCU', 'MS', 'MLS', 'LS', 'ELS', 'OTS', 'POV', 'other'] },
  angle: { type: String, enum: ['eye_level', 'low', 'high', 'bird_eye', 'dutch', 'other'] },
  movement: { type: String, enum: ['static', 'pan', 'tilt', 'dolly', 'tracking', 'crane', 'steadicam', 'handheld', 'drone', 'other'] },
  description: String,
  dialogue: String,
  duration: String,
  notes: String
}, { _id: false });

const requirementSchema = new Schema({
  category: { type: String, required: true, enum: ['prop', 'wardrobe', 'makeup', 'special_effect', 'stunt', 'vehicle', 'animal', 'other'] },
  item: { type: String, required: true },
  quantity: { type: Number, default: 1 },
  responsible: String,
  notes: String,
  status: { type: String, enum: ['pending', 'prepared', 'ready', 'missing'], default: 'pending' }
}, { _id: false });

const sceneSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  sceneNumber: { type: String, required: true },
  episodeNumber: { type: Number, default: 1 },
  title: String,
  summary: String,
  pageCount: { type: Number, default: 0 },
  scriptContent: String,
  locationType: { type: String, enum: ['interior', 'exterior', 'both'] },
  timeOfDay: { type: String, enum: ['day', 'night', 'dawn', 'dusk', 'any'] },
  location: {
    name: String,
    address: String,
    bookedFrom: Date,
    bookedTo: Date,
    contactPerson: String,
    contactPhone: String,
    notes: String
  },
  characters: [{
    name: String,
    role: String,
    actor: String,
    wardrobe: String,
    makeup: String
  }],
  shots: [shotSchema],
  requirements: [requirementSchema],
  estDuration: Number,
  shootDay: Number,
  status: {
    type: String,
    enum: ['not_started', 'scheduled', 'in_progress', 'partially_shot', 'completed', 'on_hold', 'cancelled'],
    default: 'not_started',
    index: true
  },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  completedTakes: { type: Number, default: 0 },
  totalSetupTakes: { type: Number, default: 0 },
  notes: String
}, {
  timestamps: true
});

sceneSchema.index({ projectId: 1, sceneNumber: 1 }, { unique: true });

module.exports = mongoose.model('Scene', sceneSchema);
