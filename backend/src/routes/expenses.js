import express from 'express';
import { ActivityLog, Expense, Notification, User } from '../models/index.js';
import { protect, requireManager } from '../middleware/auth.js';

const router = express.Router();

function formatExpense(doc) {
  return {
    id: doc.expenseCode,
    _id: doc._id,
    vendor: doc.vendor,
    title: doc.title,
    category: doc.category,
    department: doc.department,
    employee: doc.employeeName,
    employeeEmail: doc.employeeEmail,
    amount: doc.amount,
    date: doc.date,
    status: doc.status,
    receiptName: doc.receiptName,
    receiptType: doc.receiptType,
    receiptSize: doc.receiptSize,
    receiptPreview: doc.receiptUrl,
    receiptNote: doc.receiptNote,
    description: doc.description,
    rejectionReason: doc.rejectionReason,
    reviewedBy: doc.reviewedByName,
    reviewedAt: doc.reviewedAt ? doc.reviewedAt.toISOString() : '',
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : '',
  };
}

async function generateExpenseCode(companyId) {
  const year = new Date().getFullYear();
  const prefix = `EXP-${year}-`;
  const latest = await Expense.find({
    company: companyId,
    expenseCode: new RegExp(`^${prefix}`),
  })
    .sort({ expenseCode: -1 })
    .limit(1);

  let nextNum = 1001;
  if (latest.length > 0) {
    const parts = latest[0].expenseCode.split('-');
    const parsed = parseInt(parts[2], 10);
    if (!Number.isNaN(parsed)) nextNum = parsed + 1;
  }
  return `${prefix}${nextNum}`;
}

router.get('/', protect, async (req, res, next) => {
  try {
    const query = { company: req.user.company };
    if (req.user.role !== 'Manager' && req.user.role !== 'Admin' && req.user.role !== 'Super Admin') {
      query.submittedBy = req.user._id;
    }
    if (req.query.status) query.status = req.query.status;
    if (req.query.category) query.category = req.query.category;
    if (req.query.department) query.department = req.query.department;

    const expenses = await Expense.find(query).sort({ createdAt: -1 });
    res.json({ expenses: expenses.map(formatExpense) });
  } catch (err) {
    next(err);
  }
});

router.get('/:expenseCode', protect, async (req, res, next) => {
  try {
    const exp = await Expense.findOne({
      company: req.user.company,
      expenseCode: req.params.expenseCode,
    });
    if (!exp) return res.status(404).json({ error: 'Expense not found' });

    if (req.user.role !== 'Manager' && !exp.submittedBy.equals(req.user._id)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.json({ expense: formatExpense(exp) });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const {
      vendor,
      title,
      category,
      department,
      amount,
      date,
      receiptName,
      receiptType,
      receiptSize,
      receiptPreview,
      receiptNote,
      description,
    } = req.body;

    if (!vendor || !title || !category || !department || amount === undefined || !date) {
      return res.status(400).json({ error: 'Missing required expense fields' });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than zero' });
    }

    const isAdminSubmitter = req.user.role === 'Admin' || req.user.role === 'Super Admin';
    const expenseCode = await generateExpenseCode(req.user.company);
    const created = await Expense.create({
      expenseCode,
      company: req.user.company,
      department,
      submittedBy: req.user._id,
      employeeName: req.user.name,
      employeeEmail: req.user.email,
      vendor: String(vendor).trim(),
      title: String(title).trim(),
      category,
      amount: numericAmount,
      date,
      status: isAdminSubmitter ? 'Approved' : 'Pending',
      receiptName: receiptName || '',
      receiptType: receiptType || '',
      receiptSize: Number(receiptSize) || 0,
      receiptUrl: receiptPreview || '',
      receiptNote: (receiptNote || '').trim(),
      description: (description || '').trim(),
      ...(isAdminSubmitter
        ? {
            reviewedBy: req.user._id,
            reviewedByName: req.user.name,
            reviewedAt: new Date(),
          }
        : {}),
    });

    // Notify managers in the company (excluding the submitter)
    const managers = await User.find({
      company: req.user.company,
      role: 'Manager',
      _id: { $ne: req.user._id },
    }).select('_id');

    const recipients = managers.length > 0 ? managers.map((m) => m._id) : [req.user._id];
    await Notification.insertMany(
      recipients.map((userId) => ({
        user: userId,
        expense: created._id,
        expenseCode: created.expenseCode,
        title: 'Expense Submitted',
        message: `${req.user.name} submitted ${created.expenseCode} (${created.vendor} — ₹${created.amount.toLocaleString('en-IN')}).`,
        type: 'pending',
      }))
    );

    res.status(201).json({ expense: formatExpense(created) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:expenseCode/approve', protect, requireManager, async (req, res, next) => {
  try {
    const exp = await Expense.findOne({
      company: req.user.company,
      expenseCode: req.params.expenseCode,
    });
    if (!exp) return res.status(404).json({ error: 'Expense not found' });

    if (exp.employeeEmail.toLowerCase() === req.user.email.toLowerCase()) {
      return res.status(403).json({ error: 'Managers cannot approve their own expense' });
    }
    if (exp.status !== 'Pending') {
      return res.status(400).json({ error: `Expense is already ${exp.status}` });
    }

    exp.status = 'Approved';
    exp.rejectionReason = '';
    exp.reviewedBy = req.user._id;
    exp.reviewedByName = req.user.name;
    exp.reviewedAt = new Date();
    await exp.save();
    await ActivityLog.create({
      company: req.user.company,
      actor: req.user._id,
      actorName: req.user.name,
      action: 'EXPENSE_APPROVED',
      entityType: 'Expense',
      entityId: exp.expenseCode,
      metadata: { amount: exp.amount, vendor: exp.vendor },
    });

    await Notification.create({
      user: exp.submittedBy,
      expense: exp._id,
      expenseCode: exp.expenseCode,
      title: 'Expense Approved',
      message: `${exp.expenseCode} (${exp.vendor} — ₹${exp.amount.toLocaleString('en-IN')}) was approved by ${req.user.name}.`,
      type: 'approved',
    });

    res.json({ expense: formatExpense(exp) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:expenseCode/reject', protect, requireManager, async (req, res, next) => {
  try {
    const exp = await Expense.findOne({
      company: req.user.company,
      expenseCode: req.params.expenseCode,
    });
    if (!exp) return res.status(404).json({ error: 'Expense not found' });

    if (exp.employeeEmail.toLowerCase() === req.user.email.toLowerCase()) {
      return res.status(403).json({ error: 'Managers cannot reject their own expense' });
    }
    if (exp.status !== 'Pending') {
      return res.status(400).json({ error: `Expense is already ${exp.status}` });
    }

    const reason = String(req.body?.reason || '').trim();
    if (!reason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    exp.status = 'Rejected';
    exp.rejectionReason = reason;
    exp.reviewedBy = req.user._id;
    exp.reviewedByName = req.user.name;
    exp.reviewedAt = new Date();
    await exp.save();
    await ActivityLog.create({
      company: req.user.company,
      actor: req.user._id,
      actorName: req.user.name,
      action: 'EXPENSE_REJECTED',
      entityType: 'Expense',
      entityId: exp.expenseCode,
      metadata: { amount: exp.amount, vendor: exp.vendor, reason },
    });

    await Notification.create({
      user: exp.submittedBy,
      expense: exp._id,
      expenseCode: exp.expenseCode,
      title: 'Expense Rejected',
      message: `${exp.expenseCode} (${exp.vendor}) rejected: ${reason}`,
      type: 'rejected',
    });

    res.json({ expense: formatExpense(exp) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:expenseCode', protect, async (req, res, next) => {
  try {
    const exp = await Expense.findOne({
      company: req.user.company,
      expenseCode: req.params.expenseCode,
    });
    if (!exp) return res.status(404).json({ error: 'Expense not found' });

    if (!exp.submittedBy.equals(req.user._id)) {
      return res.status(403).json({ error: 'You can only delete your own expenses' });
    }
    if (exp.status === 'Approved') {
      return res.status(400).json({ error: 'Approved expenses cannot be deleted' });
    }

    await exp.deleteOne();
    res.json({ deleted: exp.expenseCode });
  } catch (err) {
    next(err);
  }
});

export default router;
