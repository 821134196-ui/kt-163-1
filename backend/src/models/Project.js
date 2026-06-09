const mongoose = require('mongoose');
const { Schema } = mongoose;

const memberSchema = new Schema({
  name: { type: String, required: true },
  role: {
    type: String,
    enum: ['producer', 'director', 'cinematographer', 'actor', 'script_supervisor', 'gaffer', 'grip', 'art', 'wardrobe', 'makeup', 'sound', 'editor', 'other'],
    required: true
  },
  contact: String,
  dailyRate: Number,
  userId: String
}, { _id: false, timestamps: false });

const budgetSchema = new Schema({
  total: { type: Number, default: 0 },
  used: { type: Number, default: 0 },
  categories: [{
    name: String,
    allocated: Number,
    spent: { type: Number, default: 0 }
  }]
}, { _id: false, timestamps: false });

const projectSchema = new Schema({
  title: { type: String, required: true },
  type: {
    type: String,
    enum: ['series', 'movie', 'short', 'commercial', 'mv', 'other'],
    required: true
  },
  episodes: { type: Number, default: 1 },
  synopsis: String,
  stage: {
    type: String,
    enum: ['preparation', 'shooting', 'post_production', 'completed'],
    default: 'preparation'
  },
  startDate: Date,
  endDate: Date,
  budget: budgetSchema,
  crew: [memberSchema],
  cast: [memberSchema],
  locations: [{
    name: String,
    address: String,
    contact: String
  }],
  status: {
    type: String,
    enum: ['active', 'paused', 'archived'],
    default: 'active'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

projectSchema.virtual('progress').get(function () {
  return 0;
});

module.exports = mongoose.model('Project', projectSchema);
