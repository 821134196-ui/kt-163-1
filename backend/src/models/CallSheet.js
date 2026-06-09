const mongoose = require('mongoose');
const { Schema } = mongoose;

const weatherSchema = new Schema({
  condition: { type: String, enum: ['sunny', 'cloudy', 'rainy', 'snowy', 'foggy', 'windy', 'unknown'], default: 'unknown' },
  temperatureHigh: Number,
  temperatureLow: Number,
  notes: String
}, { _id: false });

const callTimeSchema = new Schema({
  role: { type: String, required: true },
  name: String,
  callTime: { type: String, required: true },
  notes: String
}, { _id: false });

const callSheetSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  dayNumber: { type: Number, required: true },
  shootDate: { type: Date, required: true, index: true },
  title: { type: String, required: true },
  shootingDay: { type: String, default: '' },
  location: {
    name: String,
    address: String,
    latitude: Number,
    longitude: Number,
    parkingInfo: String
  },
  unitBaseCall: String,
  mealBreak: String,
  weather: weatherSchema,
  callTimes: [callTimeSchema],
  scenes: [{
    sceneId: { type: Schema.Types.ObjectId, ref: 'Scene' },
    sceneNumber: String,
    description: String,
    estimatedDuration: Number,
    shootOrder: Number,
    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'skipped', 'delayed'],
      default: 'scheduled'
    }
  }],
  equipment: [{ name: String, quantity: Number, notes: String }],
  props: [{ name: String, quantity: Number, responsible: String }],
  specialNotes: String,
  status: {
    type: String,
    enum: ['draft', 'published', 'in_progress', 'completed', 'cancelled'],
    default: 'draft'
  },
  publishedAt: Date,
  createdBy: String
}, {
  timestamps: true
});

callSheetSchema.index({ projectId: 1, shootDate: 1 }, { unique: true });

module.exports = mongoose.model('CallSheet', callSheetSchema);
