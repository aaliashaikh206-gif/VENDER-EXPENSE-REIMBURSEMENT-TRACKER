import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    legalName: { type: String, trim: true, default: '' },
    gstNumber: { type: String, trim: true, default: '' },
    fiscalYear: { type: String, trim: true, default: 'April 2026 – March 2027' },
    currency: { type: String, trim: true, default: 'INR (₹)' },
    address: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const Company = mongoose.model('Company', companySchema);
