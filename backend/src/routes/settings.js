import express from 'express';
import { Department, UserSettings } from '../models/index.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    let settings = await UserSettings.findOne({ user: req.user._id });
    if (!settings) {
      settings = await UserSettings.create({ user: req.user._id });
    }
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.patch('/', protect, async (req, res, next) => {
  try {
    const { theme, sidebarStyle, tableDensity, notifications } = req.body;
    const settings = await UserSettings.findOneAndUpdate(
      { user: req.user._id },
      {
        ...(theme ? { theme } : {}),
        ...(sidebarStyle ? { sidebarStyle } : {}),
        ...(tableDensity ? { tableDensity } : {}),
        ...(notifications ? { notifications } : {}),
      },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.patch('/profile', protect, async (req, res, next) => {
  try {
    const { name, email, title, phone, department } = req.body;
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ error: 'Name cannot be empty' });
      req.user.name = String(name).trim();
    }
    if (email !== undefined) {
      const normalized = String(email).toLowerCase().trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }
      req.user.email = normalized;
    }
    if (title !== undefined) req.user.title = String(title).trim();
    if (phone !== undefined) req.user.phone = String(phone).trim();

    if (department) {
      const dept = await Department.findOne({
        company: req.user.company,
        name: department,
      });
      if (!dept) return res.status(400).json({ error: `Invalid department: ${department}` });
      req.user.department = dept._id;
    }

    await req.user.save();
    const populated = await req.user.populate('department', 'name');
    res.json({
      profile: {
        name: populated.name,
        email: populated.email,
        title: populated.title,
        department: populated.department?.name || 'Finance',
        employeeId: populated.employeeId,
        phone: populated.phone,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
