import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import dotenv from 'dotenv';
dotenv.config({ path: new URL('../.env', import.meta.url) });

import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { connectDB } from '../src/config/db.js';
import {
  Company,
  Expense,
  User,
} from '../src/models/index.js';
import { protect, requireAdmin, requireManager, signToken } from '../src/middleware/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import authRoutes from '../src/routes/auth.js';
import expenseRoutes from '../src/routes/expenses.js';
import companyRoutes from '../src/routes/company.js';
import settingsRoutes from '../src/routes/settings.js';
import notificationRoutes from '../src/routes/notifications.js';
import adminRoutes from '../src/routes/admin.js';
import { seedDatabase } from '../src/seed.js';

let server;
let baseUrl;
let companyDoc;

async function req(path, { method = 'GET', token = '', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

before(async () => {
  await connectDB('vendor_expense_tracker_test');
  await seedDatabase();
  companyDoc = await Company.findOne();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes);
  app.use('/api/expenses', expenseRoutes);
  app.use('/api/company', companyRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.post('/api/seed/reset', protect, requireManager, async (_req, res, next) => {
    try {
      const summary = await seedDatabase();
      res.json({ ok: true, summary });
    } catch (err) {
      next(err);
    }
  });
  app.use(errorHandler);

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

after(async () => {
  if (mongoose.connection?.db) {
    await mongoose.connection.dropDatabase().catch(() => {});
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
});

describe('UNIT: Auth Middleware & JWT', () => {
  it('signToken embeds sub, role, and company', () => {
    const fakeUser = {
      _id: new mongoose.Types.ObjectId(),
      role: 'Manager',
      company: new mongoose.Types.ObjectId(),
    };
    const token = signToken(fakeUser);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    assert.equal(decoded.sub, fakeUser._id.toString());
    assert.equal(decoded.role, 'Manager');
    assert.equal(decoded.company, fakeUser.company.toString());
  });

  it('requireManager blocks Employee and allows Manager', () => {
    let blockedStatus = null;
    requireManager(
      { user: { role: 'Employee' } },
      { status: (s) => ({ json: () => { blockedStatus = s; } }) },
      () => assert.fail('Should not call next for Employee')
    );
    assert.equal(blockedStatus, 403);

    let calledNext = false;
    requireManager(
      { user: { role: 'Manager' } },
      { status: () => assert.fail('Should not fail for Manager') },
      () => { calledNext = true; }
    );
    assert.equal(calledNext, true);
  });

  it('requireAdmin blocks Manager & Employee and allows Admin', () => {
    for (const role of ['Employee', 'Manager']) {
      let blockedStatus = null;
      requireAdmin(
        { user: { role } },
        { status: (s) => ({ json: () => { blockedStatus = s; } }) },
        () => assert.fail(`Should not call next for ${role}`)
      );
      assert.equal(blockedStatus, 403);
    }

    let calledNext = false;
    requireAdmin(
      { user: { role: 'Admin' } },
      { status: () => assert.fail('Should not fail for Admin') },
      () => { calledNext = true; }
    );
    assert.equal(calledNext, true);
  });
});

describe('UNIT: Mongoose Model Validation', () => {
  it('rejects Expense with amount <= 0 or invalid category/department', async () => {
    const exp = new Expense({
      expenseCode: 'EXP-TEST-001',
      company: companyDoc._id,
      department: 'InvalidDept',
      submittedBy: new mongoose.Types.ObjectId(),
      employeeName: 'Test',
      employeeEmail: 'test@finledger.co.in',
      vendor: 'Vendor',
      title: 'Title',
      category: 'InvalidCat',
      amount: -50,
      date: '2026-12-23',
    });

    await assert.rejects(() => exp.validate(), (err) => {
      assert.ok(err.errors.department);
      assert.ok(err.errors.category);
      assert.ok(err.errors.amount);
      return true;
    });
  });

  it('User.comparePassword verifies bcrypt hash accurately', async () => {
    const hash = await bcrypt.hash('Secret123!', 10);
    const user = new User({
      company: companyDoc._id,
      employeeId: 'EMP-9999',
      name: 'Hash Test',
      email: 'hashtest@finledger.co.in',
      passwordHash: hash,
    });
    assert.equal(await user.comparePassword('Secret123!'), true);
    assert.equal(await user.comparePassword('WrongPass'), false);
  });
});

describe('INTEGRATION: Auth Routes (/api/auth)', () => {
  const empEmail = `emp_${Date.now()}@finledger.co.in`;
  const mgrEmail = `mgr_${Date.now()}@finledger.co.in`;

  it('rejects register with missing fields (400)', async () => {
    const res = await req('/auth/register', { method: 'POST', body: { email: 'a@b.com' } });
    assert.equal(res.status, 400);
  });

  it('registers Employee and Manager, rejects duplicate email (409)', async () => {
    const empRes = await req('/auth/register', {
      method: 'POST',
      body: { name: 'Test Employee', email: empEmail, password: 'Password123', role: 'Employee', departmentName: 'IT' },
    });
    assert.equal(empRes.status, 201);
    assert.ok(empRes.data.token);
    assert.equal(empRes.data.user.role, 'Employee');

    const dupRes = await req('/auth/register', {
      method: 'POST',
      body: { name: 'Dup', email: empEmail, password: 'Password123' },
    });
    assert.equal(dupRes.status, 409);

    const mgrRes = await req('/auth/register', {
      method: 'POST',
      body: { name: 'Test Manager', email: mgrEmail, password: 'Password123', role: 'Manager', departmentName: 'Finance' },
    });
    assert.equal(mgrRes.status, 201);
    assert.equal(mgrRes.data.user.role, 'Manager');
  });

  it('rejects wrong password (401) and accepts valid login (200)', async () => {
    const bad = await req('/auth/login', {
      method: 'POST',
      body: { email: empEmail, password: 'WrongPassword' },
    });
    assert.equal(bad.status, 401);

    const good = await req('/auth/login', {
      method: 'POST',
      body: { email: empEmail, password: 'Password123' },
    });
    assert.equal(good.status, 200);
    assert.ok(good.data.token);
  });

  it('protects /auth/me against missing/invalid token', async () => {
    const noTok = await req('/auth/me');
    assert.equal(noTok.status, 401);

    const badTok = await req('/auth/me', { token: 'invalid.jwt.token' });
    assert.equal(badTok.status, 401);
  });
});

describe('INTEGRATION: Expenses, RBAC & Harsh Edge Cases', () => {
  let empToken;
  let mgrToken;
  let createdCode;

  before(async () => {
    const empRes = await req('/auth/register', {
      method: 'POST',
      body: {
        name: 'Harsh Emp',
        email: `harsh_emp_${Date.now()}@finledger.co.in`,
        password: 'Password123',
        role: 'Employee',
        departmentName: 'IT',
      },
    });
    empToken = empRes.data.token;

    const mgrRes = await req('/auth/register', {
      method: 'POST',
      body: {
        name: 'Harsh Mgr',
        email: `harsh_mgr_${Date.now()}@finledger.co.in`,
        password: 'Password123',
        role: 'Manager',
        departmentName: 'Finance',
      },
    });
    mgrToken = mgrRes.data.token;
  });

  it('creates expense as Employee (201) and generates unique EXP-YYYY-XXXX code', async () => {
    const res = await req('/expenses', {
      method: 'POST',
      token: empToken,
      body: {
        vendor: 'Figma Inc',
        title: 'Design Licenses',
        category: 'Software',
        department: 'IT',
        amount: 12000,
        date: '2026-12-23',
      },
    });
    assert.equal(res.status, 201);
    assert.match(res.data.expense.id, /^EXP-\d{4}-\d+$/);
    assert.equal(res.data.expense.status, 'Pending');
    createdCode = res.data.expense.id;
  });

  it('rejects negative amount or invalid category with 400', async () => {
    const res = await req('/expenses', {
      method: 'POST',
      token: empToken,
      body: {
        vendor: 'Bad Vendor',
        title: 'Negative Test',
        category: 'InvalidCategory',
        department: 'IT',
        amount: -100,
        date: '2026-12-23',
      },
    });
    assert.equal(res.status, 400);
  });

  it('blocks Employee from approving or rejecting expenses (403)', async () => {
    const appRes = await req(`/expenses/${createdCode}/approve`, {
      method: 'PATCH',
      token: empToken,
    });
    assert.equal(appRes.status, 403);

    const rejRes = await req(`/expenses/${createdCode}/reject`, {
      method: 'PATCH',
      token: empToken,
      body: { reason: 'Trying as employee' },
    });
    assert.equal(rejRes.status, 403);
  });

  it('allows Manager to approve Employee expense (200) and records reviewer', async () => {
    const res = await req(`/expenses/${createdCode}/approve`, {
      method: 'PATCH',
      token: mgrToken,
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.expense.status, 'Approved');
    assert.equal(res.data.expense.reviewedBy, 'Harsh Mgr');
  });

  it('blocks Employee from deleting another user expense (403)', async () => {
    const delOther = await req('/expenses/EXP-2026-1024', {
      method: 'DELETE',
      token: empToken,
    });
    assert.equal(delOther.status, 403);
  });

  it('blocks Employee from modifying company budgets (403)', async () => {
    const res = await req('/company', {
      method: 'PATCH',
      token: empToken,
      body: { departmentBudgets: { IT: 9999999 } },
    });
    assert.equal(res.status, 403);
  });

  it('blocks Employee from resetting database (403)', async () => {
    const res = await req('/seed/reset', {
      method: 'POST',
      token: empToken,
    });
    assert.equal(res.status, 403);
  });

  it('handles invalid ObjectId on PATCH /api/notifications/:id/read cleanly (400)', async () => {
    const res = await req('/notifications/not-a-valid-object-id/read', {
      method: 'PATCH',
      token: empToken,
    });
    assert.equal(res.status, 400);
  });

  it('Employee GET /api/expenses returns only their own expenses', async () => {
    const res = await req('/expenses', { token: empToken });
    assert.equal(res.status, 200);
    const others = res.data.expenses.filter((e) => e.employee !== 'Harsh Emp');
    assert.equal(others.length, 0);
  });

  it('blocks Manager from self-approving their own expense (403)', async () => {
    const ownExp = await req('/expenses', {
      method: 'POST',
      token: mgrToken,
      body: {
        vendor: 'Self Vendor',
        title: 'Manager Own Expense',
        category: 'Travel',
        department: 'Finance',
        amount: 5000,
        date: '2026-12-23',
      },
    });
    assert.equal(ownExp.status, 201);

    const selfApprove = await req(`/expenses/${ownExp.data.expense.id}/approve`, {
      method: 'PATCH',
      token: mgrToken,
    });
    assert.equal(selfApprove.status, 403);
  });

  it('rejects empty rejection reason (400) and duplicate profile email (409)', async () => {
    const expRes = await req('/expenses', {
      method: 'POST',
      token: empToken,
      body: {
        vendor: 'Zoom',
        title: 'Webinar Addon',
        category: 'Software',
        department: 'IT',
        amount: 2500,
        date: '2026-12-23',
      },
    });
    assert.equal(expRes.status, 201);

    const emptyReject = await req(`/expenses/${expRes.data.expense.id}/reject`, {
      method: 'PATCH',
      token: mgrToken,
      body: { reason: '   ' },
    });
    assert.equal(emptyReject.status, 400);

    const dupProfile = await req('/settings/profile', {
      method: 'PATCH',
      token: empToken,
      body: { email: 'namiiro.priscilla@finledger.co.in' },
    });
    assert.equal(dupProfile.status, 409);
  });
});

describe('INTEGRATION: Admin Panel & Auto-Approved Expenses (/api/admin)', () => {
  let adminToken;
  let empToken;

  before(async () => {
    const adminLogin = await req('/auth/login', {
      method: 'POST',
      body: {
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'Admin');
    adminToken = adminLogin.data.token;

    const empRes = await req('/auth/register', {
      method: 'POST',
      body: {
        name: 'Admin Test Emp',
        email: `admin_emp_${Date.now()}@finledger.co.in`,
        password: 'Password123',
        role: 'Employee',
        departmentName: 'HR',
      },
    });
    empToken = empRes.data.token;
  });

  it('blocks non-Admin from /api/admin/overview and /api/admin/users (403)', async () => {
    const ov = await req('/admin/overview', { token: empToken });
    assert.equal(ov.status, 403);
    const us = await req('/admin/users', { token: empToken });
    assert.equal(us.status, 403);
  });

  it('Admin GET /api/admin/overview, /users, and /expenses with submittedByRole', async () => {
    const ov = await req('/admin/overview', { token: adminToken });
    assert.equal(ov.status, 200);
    assert.ok(ov.data.metrics.totalUsers >= 2);

    const us = await req('/admin/users', { token: adminToken });
    assert.equal(us.status, 200);
    assert.ok(us.data.users.length >= 2);

    const tx = await req('/admin/expenses', { token: adminToken });
    assert.equal(tx.status, 200);
    assert.ok(tx.data.expenses.length >= 1);
    assert.ok(tx.data.expenses[0].submittedByRole);
  });

  it('Admin submitting an expense is automatically Approved', async () => {
    const res = await req('/expenses', {
      method: 'POST',
      token: adminToken,
      body: {
        vendor: 'Admin Cloud Vendor',
        title: 'Enterprise Audit Tool',
        category: 'Software',
        department: 'Finance',
        amount: 9500,
        date: '2026-12-26',
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.expense.status, 'Approved');
    assert.equal(res.data.expense.reviewedBy, 'System Administrator');
  });

  it('Admin can promote an Employee to Manager and toggle active status', async () => {
    const usersRes = await req('/admin/users?role=Employee', { token: adminToken });
    const target = usersRes.data.users.find((u) => u.name === 'Admin Test Emp');
    assert.ok(target);

    const promote = await req(`/admin/users/${target.id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { role: 'Manager', isActive: false },
    });
    assert.equal(promote.status, 200);
    assert.equal(promote.data.user.role, 'Manager');
    assert.equal(promote.data.user.isActive, false);
  });
});
