import dotenv from 'dotenv';
dotenv.config({ path: new URL('../.env', import.meta.url) });
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import {
  Company,
  Department,
  Expense,
  Notification,
  User,
  UserSettings,
  ActivityLog,
} from './models/index.js';
import {
  DEFAULT_COMPANY,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  INITIAL_EXPENSES,
  INITIAL_NOTIFICATIONS,
} from '../../frontend/src/data/seedData.js';
import { DEPARTMENT_META } from '../../frontend/src/data/constants.js';

export async function seedDatabase() {
  await Promise.all([
    ActivityLog.deleteMany({}),
    Notification.deleteMany({}),
    Expense.deleteMany({}),
    UserSettings.deleteMany({}),
    User.deleteMany({}),
    Department.deleteMany({}),
    Company.deleteMany({}),
  ]);

  const company = await Company.create({
    name: DEFAULT_COMPANY.name,
    legalName: DEFAULT_COMPANY.legalName,
    gstNumber: DEFAULT_COMPANY.gstNumber,
    fiscalYear: DEFAULT_COMPANY.fiscalYear,
    currency: DEFAULT_COMPANY.currency,
    address: DEFAULT_COMPANY.address,
  });

  const departmentDocs = {};
  for (const [name, budget] of Object.entries(DEFAULT_COMPANY.departmentBudgets)) {
    const meta = DEPARTMENT_META[name] || {};
    departmentDocs[name] = await Department.create({
      company: company._id,
      name,
      budget,
      costCenter: meta.costCenter || '',
      headName: meta.head || '',
      description: meta.description || '',
    });
  }

  const passwordHash = await bcrypt.hash('Demo@1234', 10);

  const mainUser = await User.create({
    company: company._id,
    department: departmentDocs[DEFAULT_PROFILE.department]?._id,
    employeeId: DEFAULT_PROFILE.employeeId,
    name: DEFAULT_PROFILE.name,
    email: DEFAULT_PROFILE.email,
    passwordHash,
    title: DEFAULT_PROFILE.title,
    phone: DEFAULT_PROFILE.phone,
    role: 'Manager',
  });

  await UserSettings.create({
    user: mainUser._id,
    theme: DEFAULT_SETTINGS.theme,
    sidebarStyle: DEFAULT_SETTINGS.sidebarStyle,
    tableDensity: DEFAULT_SETTINGS.tableDensity,
    notifications: DEFAULT_SETTINGS.notifications,
  });

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    const adminUser = await User.create({
      company: company._id,
      department: departmentDocs.Finance?._id,
      employeeId: 'ADM-0001',
      name: 'System Administrator',
      email: process.env.ADMIN_EMAIL.toLowerCase().trim(),
      passwordHash: adminPasswordHash,
      title: 'Platform Administrator',
      role: 'Admin',
    });

    await UserSettings.create({
      user: adminUser._id,
      theme: DEFAULT_SETTINGS.theme,
      sidebarStyle: DEFAULT_SETTINGS.sidebarStyle,
      tableDensity: DEFAULT_SETTINGS.tableDensity,
      notifications: DEFAULT_SETTINGS.notifications,
    });
  }

  const createdExpenses = {};
  for (const item of INITIAL_EXPENSES) {
    const exp = await Expense.create({
      expenseCode: item.id,
      company: company._id,
      department: item.department,
      submittedBy: mainUser._id,
      employeeName: item.employee,
      employeeEmail: item.employeeEmail,
      vendor: item.vendor,
      title: item.title,
      category: item.category,
      amount: item.amount,
      date: item.date,
      status: item.status,
      receiptName: item.receiptName || '',
      receiptType: item.receiptType || '',
      receiptSize: item.receiptSize || 0,
      receiptUrl: item.receiptPreview || '',
      receiptNote: item.receiptNote || '',
      description: item.description || '',
      rejectionReason: item.rejectionReason || '',
      reviewedBy: item.reviewedBy ? mainUser._id : null,
      reviewedByName: item.reviewedBy || '',
      reviewedAt: item.reviewedAt ? new Date(item.reviewedAt) : null,
    });
    createdExpenses[item.id] = exp;
  }

  for (const notif of INITIAL_NOTIFICATIONS) {
    await Notification.create({
      user: mainUser._id,
      expense: createdExpenses[notif.expenseId]?._id || null,
      expenseCode: notif.expenseId || '',
      title: notif.title,
      message: notif.message,
      type: notif.type,
      read: Boolean(notif.read),
    });
  }

  return {
    company: company.name,
    departments: Object.keys(departmentDocs).length,
    users: 1,
    expenses: Object.keys(createdExpenses).length,
    notifications: INITIAL_NOTIFICATIONS.length,
  };
}

// Allow running directly via `node src/seed.js`
const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  connectDB()
    .then(() => seedDatabase())
    .then((summary) => {
      console.log('Database seeded successfully:', summary);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
