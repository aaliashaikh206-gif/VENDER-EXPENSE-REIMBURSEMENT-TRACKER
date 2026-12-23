import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    expenseCode: { type: String, required: true, unique: true, trim: true },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    department: {
      type: String,
      required: true,
      enum: ['IT', 'HR', 'Finance', 'Marketing', 'Operations'],
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    employeeName: { type: String, required: true, trim: true },
    employeeEmail: { type: String, required: true, lowercase: true, trim: true },
    vendor: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Travel', 'Food', 'Software', 'Office Supplies', 'Accommodation', 'Other'],
    },
    amount: { type: Number, required: true, min: 0.01 },
    date: { type: String, required: true }, // YYYY-MM-DD
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    receiptName: { type: String, default: '' },
    receiptType: { type: String, default: '' },
    receiptSize: { type: Number, default: 0 },
    receiptUrl: { type: String, default: '' },
    receiptNote: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    rejectionReason: { type: String, trim: true, default: '' },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedByName: { type: String, trim: true, default: '' },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

expenseSchema.index({ company: 1, status: 1, date: -1 });
expenseSchema.index({ submittedBy: 1, createdAt: -1 });

export const Expense = mongoose.model('Expense', expenseSchema);
