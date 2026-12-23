import express from 'express';
import mongoose from 'mongoose';
import { Notification } from '../models/index.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

function formatNotification(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    message: doc.message,
    type: doc.type,
    read: doc.read,
    expenseId: doc.expenseCode || '',
    time: doc.createdAt
      ? new Date(doc.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
      : 'Just now',
  };
}

router.get('/', protect, async (req, res, next) => {
  try {
    const items = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ notifications: items.map(formatNotification) });
  } catch (err) {
    next(err);
  }
});

router.patch('/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid notification ID' });
    }
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Notification not found' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
