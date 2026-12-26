export const CATEGORIES = [
  'Travel',
  'Food',
  'Software',
  'Office Supplies',
  'Accommodation',
  'Other',
];

export const DEPARTMENTS = [
  'IT',
  'HR',
  'Finance',
  'Marketing',
  'Operations',
];

export const STATUSES = ['Pending', 'Approved', 'Rejected'];

export const ROLES = {
  EMPLOYEE: 'Employee',
  MANAGER: 'Manager',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
};

export const CATEGORY_COLORS = {
  Travel: '#B45309',
  Food: '#D97706',
  Software: '#78350F',
  'Office Supplies': '#0D9488',
  Accommodation: '#7C3AED',
  Other: '#64748B',
};

export const CATEGORY_BADGE_STYLES = {
  Travel: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
  Food: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  Software: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800',
  'Office Supplies': 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800',
  Accommodation: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800',
  Other: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export const DEPARTMENT_COLORS = {
  IT: '#B45309',
  HR: '#0D9488',
  Finance: '#78350F',
  Marketing: '#7C3AED',
  Operations: '#D97706',
};

export const DEPARTMENT_META = {
  IT: {
    description: 'Cloud infrastructure, SaaS tools, developer hardware, and cybersecurity vendors.',
    head: 'Vikram Deshmukh',
    costCenter: 'CC-1010',
    accent: 'from-royal-600 to-navy-950',
    softBg: 'bg-amber-50 dark:bg-amber-950/40',
    softText: 'text-amber-800 dark:text-amber-300',
  },
  HR: {
    description: 'Recruitment agencies, employee onboarding, team offsites, and wellness programs.',
    head: 'Meera Krishnan',
    costCenter: 'CC-2020',
    accent: 'from-teal-600 to-emerald-800',
    softBg: 'bg-teal-50 dark:bg-teal-950/40',
    softText: 'text-teal-700 dark:text-teal-300',
  },
  Finance: {
    description: 'Audit firms, accounting licenses, legal counsel, and compliance services.',
    head: 'Rajesh Kulkarni',
    costCenter: 'CC-3030',
    accent: 'from-navy-950 to-slate-800',
    softBg: 'bg-indigo-50 dark:bg-indigo-950/40',
    softText: 'text-indigo-800 dark:text-indigo-300',
  },
  Marketing: {
    description: 'Campaign agencies, trade events, creative software, and brand sponsorships.',
    head: 'Ananya Sen',
    costCenter: 'CC-4040',
    accent: 'from-violet-600 to-indigo-900',
    softBg: 'bg-violet-50 dark:bg-violet-950/40',
    softText: 'text-violet-700 dark:text-violet-300',
  },
  Operations: {
    description: 'Logistics partners, facility maintenance, office supplies, and vendor travel.',
    head: 'Karthik Reddy',
    costCenter: 'CC-5050',
    accent: 'from-amber-600 to-orange-800',
    softBg: 'bg-amber-50 dark:bg-amber-950/40',
    softText: 'text-amber-700 dark:text-amber-300',
  },
};

export const QUICK_REJECTION_REASONS = [
  'Missing or illegible GST tax invoice / receipt',
  'Expense exceeds approved department policy limit',
  'Duplicate reimbursement request already processed',
  'Insufficient business justification provided',
  'Incorrect department or cost center selected',
  'Non-reimbursable personal expense item',
];

export const MONTHS = [
  { value: '1', label: 'January', short: 'Jan' },
  { value: '2', label: 'February', short: 'Feb' },
  { value: '3', label: 'March', short: 'Mar' },
  { value: '4', label: 'April', short: 'Apr' },
  { value: '5', label: 'May', short: 'May' },
  { value: '6', label: 'June', short: 'Jun' },
  { value: '7', label: 'July', short: 'Jul' },
  { value: '8', label: 'August', short: 'Aug' },
  { value: '9', label: 'September', short: 'Sep' },
  { value: '10', label: 'October', short: 'Oct' },
  { value: '11', label: 'November', short: 'Nov' },
  { value: '12', label: 'December', short: 'Dec' },
];

export const ALLOWED_RECEIPT_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
];

export const ALLOWED_RECEIPT_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];

export const MAX_RECEIPT_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_PERSIST_DATA_URL_BYTES = 450 * 1024; // ~450 KB for safe LocalStorage quota
