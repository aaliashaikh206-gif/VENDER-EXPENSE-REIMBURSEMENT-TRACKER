import express from 'express';
import { Company, Department } from '../models/index.js';
import { protect, requireManager } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const company = await Company.findById(req.user.company);
    if (!company) return res.status(404).json({ error: 'Company not found' });

    const departments = await Department.find({ company: req.user.company });
    const departmentBudgets = {};
    for (const d of departments) {
      departmentBudgets[d.name] = d.budget;
    }

    res.json({
      company: {
        name: company.name,
        legalName: company.legalName,
        gstNumber: company.gstNumber,
        fiscalYear: company.fiscalYear,
        currency: company.currency,
        address: company.address,
        departmentBudgets,
      },
      departments,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/', protect, requireManager, async (req, res, next) => {
  try {
    const { name, legalName, gstNumber, fiscalYear, currency, address, departmentBudgets } = req.body;
    const company = await Company.findById(req.user.company);
    if (!company) return res.status(404).json({ error: 'Company not found' });

    if (departmentBudgets && typeof departmentBudgets === 'object') {
      for (const [deptName, budget] of Object.entries(departmentBudgets)) {
        const numeric = Number(budget);
        if (!Number.isFinite(numeric) || numeric < 0) {
          return res.status(400).json({ error: `Invalid budget for ${deptName}` });
        }
      }
    }

    if (name !== undefined) company.name = String(name).trim();
    if (legalName !== undefined) company.legalName = String(legalName).trim();
    if (gstNumber !== undefined) company.gstNumber = String(gstNumber).trim();
    if (fiscalYear !== undefined) company.fiscalYear = String(fiscalYear).trim();
    if (currency !== undefined) company.currency = String(currency).trim();
    if (address !== undefined) company.address = String(address).trim();
    await company.save();

    if (departmentBudgets && typeof departmentBudgets === 'object') {
      for (const [deptName, budget] of Object.entries(departmentBudgets)) {
        await Department.findOneAndUpdate(
          { company: company._id, name: deptName },
          { budget: Number(budget) },
          { runValidators: true }
        );
      }
    }

    const departments = await Department.find({ company: company._id });
    const budgetsMap = {};
    for (const d of departments) budgetsMap[d.name] = d.budget;

    res.json({
      company: {
        name: company.name,
        legalName: company.legalName,
        gstNumber: company.gstNumber,
        fiscalYear: company.fiscalYear,
        currency: company.currency,
        address: company.address,
        departmentBudgets: budgetsMap,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
