import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { Company, Department, User, UserSettings } from '../models/index.js';
import { protect, signToken } from '../middleware/auth.js';
import { ActivityLog } from '../models/index.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, limit: 30, message: 'Too many authentication requests' });
router.use(authLimiter);

function serializeUser(user, deptName = 'Finance') {
  return {
    id: user._id,
    employeeId: user.employeeId,
    name: user.name,
    email: user.email,
    title: user.title,
    phone: user.phone,
    role: user.role,
    department: deptName,
    companyId: user.company,
    isActive: user.isActive !== false,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, title, phone, role, departmentName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const normalizedEmail = String(email).toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const company = await Company.findOne();
    if (!company) {
      return res.status(500).json({ error: 'Company not initialized' });
    }

    const dept = await Department.findOne({
      company: company._id,
      name: departmentName || 'Finance',
    });

    const passwordHash = await bcrypt.hash(password, 10);
    const employeeId = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

    const user = await User.create({
      company: company._id,
      department: dept?._id,
      employeeId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      title: title || 'Team Member',
      phone: phone || '',
      role: 'Employee',
    });

    await UserSettings.create({ user: user._id });
    await ActivityLog.create({
      company: company._id,
      actor: user._id,
      actorName: user.name,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id.toString(),
    });

    const token = signToken(user);
    user.lastLoginAt = new Date();
    await user.save();
    res.status(201).json({
      token,
      user: serializeUser(user, dept?.name || 'Finance'),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash')
      .populate('department', 'name');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (user.isActive === false) {
      return res.status(403).json({ error: 'Account is inactive' });
    }

    const token = signToken(user);
    user.lastLoginAt = new Date();
    await user.save();
    res.json({
      token,
      user: serializeUser(user, user.department?.name || 'Finance'),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpires');
    const genericMessage = 'If an account exists for this email, a password reset link has been sent.';
    if (!user) {
      return res.json({ ok: true, message: genericMessage });
    }
    if (user.isActive === false) {
      return res.json({ ok: true, message: genericMessage });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    if (process.env.RESEND_API_KEY) {
      const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
      const resetUrl = `${clientUrl}/reset-password/${rawToken}`;
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'FinLedger <no-reply@example.com>',
          to: [email],
          subject: 'Reset your FinLedger password',
          html: `<p>You requested a FinLedger password reset.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes.</p>`,
        }),
      });
    }

    res.json({ ok: true, message: genericMessage });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const token = String(req.body?.token || '').trim();
    const password = String(req.body?.password || '');
    if (!token || !password) {
      return res.status(400).json({ error: 'Reset token and new password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { $gt: new Date() },
      isActive: true,
    }).select('+passwordResetTokenHash +passwordResetExpires');
    if (!user) {
      return res.status(400).json({ error: 'Reset link is invalid or has expired' });
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;
    await user.save();

    await ActivityLog.create({
      company: user.company,
      actor: user._id,
      actorName: user.name,
      action: 'PASSWORD_RESET',
      entityType: 'User',
      entityId: user._id.toString(),
    });

    res.json({ ok: true, message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    next(err);
  }
});

// Demo-mode auto-login for the default seeded user
router.post('/demo-login', async (_req, res) => {
  try {
    const user = await User.findOne({ email: 'namiiro.priscilla@finledger.co.in' }).populate(
      'department',
      'name'
    );
    if (!user) {
      return res.status(404).json({ error: 'Demo user not seeded' });
    }
    const token = signToken(user);
    user.lastLoginAt = new Date();
    await user.save();
    res.json({
      token,
      user: serializeUser(user, user.department?.name || 'Finance'),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  const populated = await req.user.populate('department', 'name');
  res.json({ user: serializeUser(populated, populated.department?.name || 'Finance') });
});

router.patch('/role', (_req, res) => {
  return res.status(405).json({ error: 'Roles can only be changed by an authorized administrator' });
});

export default router;
