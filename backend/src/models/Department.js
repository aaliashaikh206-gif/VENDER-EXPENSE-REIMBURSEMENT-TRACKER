import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    name: {
      type: String,
      required: true,
      enum: ['IT', 'HR', 'Finance', 'Marketing', 'Operations'],
      trim: true,
    },
    budget: { type: Number, required: true, min: 0, default: 0 },
    costCenter: { type: String, trim: true, default: '' },
    headName: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

departmentSchema.index({ company: 1, name: 1 }, { unique: true });

export const Department = mongoose.model('Department', departmentSchema);
