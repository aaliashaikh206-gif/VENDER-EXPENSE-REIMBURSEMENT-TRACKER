import express from 'express';
import mongoose from 'mongoose';
import { ActivityLog, Expense, User } from '../models/index.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, requireAdmin);

router.get('/overview', async (req, res, next) => {
  try {
    const company = req.user.company;
    const [
      totalUsers,
      activeUsers,
      totalTransactions,
      pendingExpenses,
      approvedExpenses,
      rejectedExpenses,
      monthlyExpenses,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments({ company }),
      User.countDocuments({ company, isActive: true }),
      Expense.countDocuments({ company }),
      Expense.countDocuments({ company, status: 'Pending' }),
      Expense.countDocuments({ company, status: 'Approved' }),
      Expense.countDocuments({ company, status: 'Rejected' }),
      Expense.aggregate([
        { $match: { company: new mongoose.Types.ObjectId(company) } },
        {
          $group: {
            _id: { $substr: ['$date', 0, 7] },
            expenses: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
      ActivityLog.find({ company }).sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    const [amounts] = await Expense.aggregate([
      { $match: { company: new mongoose.Types.ObjectId(company) } },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          approved: {
            $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, '$amount', 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, '$amount', 0] },
          },
        },
      },
    ]);

    res.json({
      metrics: {
        totalUsers,
        activeUsers,
        totalTransactions,
        totalExpenses: amounts?.total || 0,
        approvedExpenses,
        rejectedExpenses,
        pendingExpenses,
        outstandingReimbursements: amounts?.pending || 0,
      },
      monthlyExpenses,
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const query = { company: req.user.company };
    if (req.query.role) query.role = req.query.role;
    if (req.query.status) query.isActive = req.query.status === 'active';
    if (req.query.search) {
      const search = String(req.query.search).trim();
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .populate('department', 'name')
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    res.json({
      users: users.map((user) => ({
        id: user._id,
        employeeId: user.employeeId,
        name: user.name,
        email: user.email,
        title: user.title,
        phone: user.phone,
        role: user.role,
        department: user.department?.name || '',
        isActive: user.isActive !== false,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const user = await User.findOne({ _id: req.params.id, company: req.user.company });
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user._id.equals(req.user._id)) {
      return res.status(400).json({ error: 'Use account settings for your own profile' });
    }

    const allowedRoles = req.user.role === 'Super Admin'
      ? ['Employee', 'Manager', 'Admin', 'Super Admin']
      : ['Employee', 'Manager', 'Admin'];
    if (req.body.role !== undefined) {
      if (!allowedRoles.includes(req.body.role)) {
        return res.status(400).json({ error: 'Invalid role' });
      }
      user.role = req.body.role;
    }
    if (req.body.isActive !== undefined) {
      user.isActive = Boolean(req.body.isActive);
    }
    if (req.body.title !== undefined) user.title = String(req.body.title).trim();
    if (req.body.phone !== undefined) user.phone = String(req.body.phone).trim();
    await user.save();

    await ActivityLog.create({
      company: req.user.company,
      actor: req.user._id,
      actorName: req.user.name,
      action: req.body.isActive === false ? 'USER_DEACTIVATED' : 'USER_UPDATED',
      entityType: 'User',
      entityId: user._id.toString(),
      metadata: { role: user.role, isActive: user.isActive },
    });

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/expenses', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const query = { company: req.user.company };
    if (req.query.status) query.status = req.query.status;
    if (req.query.category) query.category = req.query.category;
    if (req.query.department) query.department = req.query.department;
    if (req.query.search) {
      const search = String(req.query.search).trim();
      query.$or = [
        { expenseCode: { $regex: search, $options: 'i' } },
        { vendor: { $regex: search, $options: 'i' } },
        { employeeName: { $regex: search, $options: 'i' } },
      ];
    }

    const [rawExpenses, total] = await Promise.all([
      Expense.find(query)
        .populate('submittedBy', 'role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Expense.countDocuments(query),
    ]);
    const expenses = rawExpenses.map((e) => ({
      ...e,
      id: e.expenseCode,
      submittedByRole: e.submittedBy?.role || 'Employee',
    }));
    res.json({
      expenses,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/activity', async (req, res, next) => {
  try {
    const logs = await ActivityLog.find({ company: req.user.company })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
