import mongoose from 'mongoose';

const userSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    sidebarStyle: { type: String, enum: ['navy', 'slate'], default: 'navy' },
    tableDensity: { type: String, enum: ['comfortable', 'compact'], default: 'comfortable' },
    notifications: {
      emailAlerts: { type: Boolean, default: true },
      approvalUpdates: { type: Boolean, default: true },
      rejectionAlerts: { type: Boolean, default: true },
      pendingReminders: { type: Boolean, default: true },
      weeklyDigest: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export const UserSettings = mongoose.model('UserSettings', userSettingsSchema);
