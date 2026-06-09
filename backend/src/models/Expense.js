const mongoose = require('mongoose');
const { Schema } = mongoose;

const expenseSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  category: {
    type: String,
    required: true,
    enum: [
      'crew_labor',
      'cast_labor',
      'location',
      'equipment',
      'wardrobe',
      'makeup',
      'props',
      'catering',
      'transportation',
      'accommodation',
      'post_production',
      'other'
    ],
    index: true
  },
  type: { type: String, enum: ['daily_wage', 'rental', 'purchase', 'reimbursement', 'other'] },
  title: { type: String, required: true },
  description: String,
  amount: { type: Number, required: true },
  currency: { type: String, default: 'CNY' },
  date: { type: Date, required: true, index: true },
  callSheetId: { type: Schema.Types.ObjectId, ref: 'CallSheet', index: true },
  recipient: {
    name: String,
    role: String,
    contact: String
  },
  quantity: { type: Number, default: 1 },
  unitPrice: Number,
  unit: String,
  submittedBy: String,
  status: {
    type: String,
    enum: ['pending_approval', 'approved', 'paid', 'rejected', 'draft'],
    default: 'draft',
    index: true
  },
  approvedBy: String,
  approvedAt: Date,
  paidAt: Date,
  paymentMethod: { type: String, enum: ['cash', 'bank_transfer', 'wechat', 'alipay', 'card', 'other'] },
  receiptUrl: String,
  budgetCategory: String,
  notes: String,
  rejectionReason: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Expense', expenseSchema);
