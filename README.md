# Vendor Expense & Reimbursement Tracker

A modern, enterprise-grade SaaS frontend web application built with **React**, **Vite**, **Tailwind CSS**, **Lucide React Icons**, and **Recharts** for submitting, tracking, reviewing, approving, and analyzing business vendor expenses and employee reimbursements.

All data persists in the browser via **LocalStorage** and is managed through a shared **React Context API** store so every dashboard KPI card, chart, table, badge, notification, and CSV export stays dynamically synchronized.

## Features

- **Dashboard**: Real-time summary KPI cards (Total, Pending, Approved, Rejected), Monthly Spending Bar Chart, Category-wise Donut Chart, Department-wise Expense Chart, and clickable Recent Expenses table.
- **Submit Expense**: Validated form with INR amount checks, PDF/JPG/PNG receipt drag-and-drop upload with live preview, unique Expense ID generation (`EXP-YYYY-XXXX`), and live request preview card.
- **All Expenses**: Searchable, sortable, paginated enterprise table with Category, Department, Status, and Date Range filters, quick Manager actions, and full Expense Detail & Receipt Preview modal.
- **Manager Approval Queue**: Dedicated FIFO review interface for pending requests with confirmation modal for approvals, required rejection reason modal, waiting-days indicator, and Employee/Manager role guard.
- **Reports & Analytics**: Filter by Month and Year, inspect Monthly Expense Trends, Category-wise and Department-wise charts, and export RFC-4180 CSV containing Expense ID, Vendor, Category, Amount, Date, Department, Employee, Status, and Rejection Reason.
- **Departments**: Dedicated budget utilization and spend cards for IT, HR, Finance, Marketing, and Operations plus comparative Budget vs Actual chart.
- **Settings**: User Profile, Company Information & Department Budgets, Notification toggles, Theme Preferences (Light/Dark, Deep Navy/Slate sidebar, table density), Demo Role Switcher, and Reset Demo Data control.

## Tech Stack

- HTML5, CSS3, JavaScript (ES6+)
- React 18 & Vite 6
- Tailwind CSS 3
- Lucide React Icons
- Recharts
- LocalStorage Persistence

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```
