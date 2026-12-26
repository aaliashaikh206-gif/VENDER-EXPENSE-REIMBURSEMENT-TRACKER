import { useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  FileImage,
  FileText,
  IndianRupee,
  RotateCcw,
  Send,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import {
  ALLOWED_RECEIPT_EXTENSIONS,
  ALLOWED_RECEIPT_TYPES,
  CATEGORIES,
  DEPARTMENTS,
  MAX_PERSIST_DATA_URL_BYTES,
  MAX_RECEIPT_SIZE_BYTES,
} from '../data/constants';
import { CategoryBadge, StatusBadge } from '../components/common/StatusBadge';
import { formatDate, formatFileSize, formatINR, readFileAsDataUrl } from '../utils/formatters';

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

const INITIAL_FORM = (defaultDept) => ({
  vendor: '',
  title: '',
  category: '',
  amount: '',
  date: getTodayISO(),
  department: defaultDept || '',
  receiptNote: '',
  description: '',
});

export function SubmitExpense() {
  const { submitExpense, profile, navigateTo, addToast } = useExpenses();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(() => INITIAL_FORM(profile.department));
  const [receipt, setReceipt] = useState(null); // { name, type, size, preview }
  const [errors, setErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState(null);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const processFile = async (file) => {
    if (!file) return;
    const ext = `.${(file.name.split('.').pop() || '').toLowerCase()}`;
    const validType =
      ALLOWED_RECEIPT_TYPES.includes(file.type) || ALLOWED_RECEIPT_EXTENSIONS.includes(ext);

    if (!validType) {
      setErrors((prev) => ({
        ...prev,
        receipt: 'Only PDF, JPG, and PNG files are allowed.',
      }));
      addToast({
        type: 'error',
        title: 'Unsupported File Format',
        message: 'Please upload a receipt in PDF, JPG, or PNG format.',
      });
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        receipt: 'Receipt file must be smaller than 2 MB.',
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, receipt: '' }));

    let preview = '';
    if (file.size <= MAX_PERSIST_DATA_URL_BYTES || file.type.startsWith('image/')) {
      try {
        preview = await readFileAsDataUrl(file);
      } catch {
        preview = '';
      }
    }

    setReceipt({
      name: file.name,
      type: file.type || (ext === '.pdf' ? 'application/pdf' : 'image/jpeg'),
      size: file.size,
      preview,
      isLarge: file.size > MAX_PERSIST_DATA_URL_BYTES,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const clearReceipt = () => {
    setReceipt(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validate = () => {
    const next = {};
    if (!form.vendor.trim()) next.vendor = 'Vendor name is required.';
    if (!form.title.trim()) next.title = 'Expense title is required.';
    if (!form.category) next.category = 'Please select an expense category.';
    if (!form.department) next.department = 'Please select a department.';
    if (!form.date) next.date = 'Expense date is required.';

    const amountNum = Number(form.amount);
    if (!form.amount || Number.isNaN(amountNum)) {
      next.amount = 'Enter a valid reimbursement amount.';
    } else if (amountNum <= 0) {
      next.amount = 'Amount must be greater than zero.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      addToast({
        type: 'error',
        title: 'Check Required Fields',
        message: 'Please correct the highlighted fields before submitting.',
      });
      return;
    }

    const created = submitExpense({
      ...form,
      amount: Number(form.amount),
      receiptName: receipt?.name || '',
      receiptType: receipt?.type || '',
      receiptSize: receipt?.size || 0,
      receiptPreview: receipt?.preview || '',
    });

    setLastSubmitted({
      id: created?.id,
      vendor: form.vendor.trim(),
      amount: Number(form.amount),
    });
    setForm(INITIAL_FORM(profile.department));
    clearReceipt();
    setErrors({});
  };

  const handleReset = () => {
    setForm(INITIAL_FORM(profile.department));
    clearReceipt();
    setErrors({});
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-navy-950 dark:text-white tracking-tight">
            Submit New Expense
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Log a vendor invoice or reimbursement claim. All submissions start as{' '}
            <span className="font-semibold text-amber-600 dark:text-amber-400">Pending</span> for
            manager approval.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('expenses')}
          className="btn-secondary self-start sm:self-auto"
        >
          View All Expenses
        </button>
      </div>

      {/* Confirmation Banner */}
      {lastSubmitted && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-bold text-emerald-900 dark:text-emerald-200">
                {lastSubmitted.id ? `${lastSubmitted.id} saved` : 'Reimbursement request saved'} for {lastSubmitted.vendor} ({formatINR(lastSubmitted.amount)})
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                Unique Expense ID assigned and queued in the Manager Approval Queue.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo('approvals')}
              className="btn-success text-xs px-3 py-2"
            >
              Open Approval Queue
            </button>
            <button
              type="button"
              onClick={() => setLastSubmitted(null)}
              className="text-xs font-semibold text-emerald-800 dark:text-emerald-200 px-2 py-1 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Form Card */}
        <form onSubmit={handleSubmit} className="card p-6 xl:col-span-2 space-y-6" noValidate>
          <div className="border-b border-slate-200/80 dark:border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Expense &amp; Vendor Information
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Fields marked with <span className="text-red-500">*</span> are mandatory.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Vendor Name */}
            <div>
              <label htmlFor="exp-vendor" className="label-text">
                Vendor Name <span className="text-red-500">*</span>
              </label>
              <input
                id="exp-vendor"
                type="text"
                value={form.vendor}
                onChange={(e) => updateField('vendor', e.target.value)}
                placeholder="e.g., Amazon Web Services India"
                className={`input-field ${errors.vendor ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              />
              {errors.vendor && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.vendor}
                </p>
              )}
            </div>

            {/* Expense Title */}
            <div>
              <label htmlFor="exp-title" className="label-text">
                Expense Title <span className="text-red-500">*</span>
              </label>
              <input
                id="exp-title"
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g., Monthly Cloud Hosting Renewal"
                className={`input-field ${errors.title ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              />
              {errors.title && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.title}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label htmlFor="exp-category" className="label-text">
                Expense Category <span className="text-red-500">*</span>
              </label>
              <select
                id="exp-category"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className={`input-field ${errors.category ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              >
                <option value="">Select category...</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.category}
                </p>
              )}
            </div>

            {/* Department */}
            <div>
              <label htmlFor="exp-department" className="label-text">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                id="exp-department"
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
                className={`input-field ${errors.department ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              >
                <option value="">Select department...</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.department}
                </p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="exp-amount" className="label-text">
                Amount (INR) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="exp-amount"
                  type="number"
                  min="0.01"
                  step="any"
                  value={form.amount}
                  onChange={(e) => updateField('amount', e.target.value)}
                  placeholder="0.00"
                  className={`input-field pl-9 ${errors.amount ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                />
              </div>
              {errors.amount && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.amount}
                </p>
              )}
            </div>

            {/* Date */}
            <div>
              <label htmlFor="exp-date" className="label-text">
                Expense Date <span className="text-red-500">*</span>
              </label>
              <input
                id="exp-date"
                type="date"
                value={form.date}
                onChange={(e) => updateField('date', e.target.value)}
                className={`input-field ${errors.date ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
              />
              {errors.date && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Receipt Upload */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
            <label className="label-text mb-0">Receipt Upload (PDF, JPG, PNG • Max 2 MB)</label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
              id="receipt-file-input"
            />

            {!receipt ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-2xl border-2 border-dashed p-7 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-royal-600 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-slate-300 dark:border-slate-700 hover:border-royal-500 hover:bg-amber-50/40 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-royal-600 dark:text-amber-300 flex items-center justify-center mb-3">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Click to upload receipt or drag &amp; drop here
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Accepted formats: PDF, JPG, PNG (up to 2 MB)
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2.5 rounded-xl shrink-0 ${
                        receipt.type === 'application/pdf'
                          ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                          : 'bg-amber-50 text-royal-600 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {receipt.type === 'application/pdf' ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <FileImage className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {receipt.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatFileSize(receipt.size)} • Ready to attach
                        {receipt.isLarge ? ' (metadata persisted if >450KB)' : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearReceipt}
                    className="p-2 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors shrink-0"
                    aria-label="Remove selected receipt"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {receipt.type?.startsWith('image/') && receipt.preview && (
                  <div className="flex justify-center rounded-xl bg-white dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-700">
                    <img
                      src={receipt.preview}
                      alt="Selected receipt preview"
                      className="max-h-44 w-auto rounded-lg object-contain"
                    />
                  </div>
                )}
              </div>
            )}

            {errors.receipt && (
              <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.receipt}
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label htmlFor="exp-receipt-note" className="label-text">
                Receipt Note
              </label>
              <input
                id="exp-receipt-note"
                type="text"
                value={form.receiptNote}
                onChange={(e) => updateField('receiptNote', e.target.value)}
                placeholder="e.g., GST tax invoice #INV-2026-884 included"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="exp-desc" className="label-text">
                Additional Description
              </label>
              <textarea
                id="exp-desc"
                rows={4}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Provide business context, client/project name, or cost center notes for the approving manager..."
                className="input-field resize-none"
              />
            </div>
          </div>

          {/* Submit Row */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200/80 dark:border-slate-800">
            <button type="button" onClick={handleReset} className="btn-secondary">
              <RotateCcw className="w-4 h-4" />
              Clear Form
            </button>
            <button type="submit" className="btn-primary px-6">
              <Send className="w-4 h-4" />
              Submit Expense Request
            </button>
          </div>
        </form>

        {/* Live Summary Card */}
        <aside className="space-y-4">
          <div className="card overflow-hidden">
            <div className="bg-gradient-to-br from-[#F5B700] via-[#E39600] to-[#C87600] text-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                Live Request Preview
              </p>
              <h4 className="mt-1.5 text-lg font-bold truncate">
                {form.vendor.trim() || 'Vendor Name'}
              </h4>
              <p className="text-xs text-white/90 truncate">
                {form.title.trim() || 'Expense title will appear here'}
              </p>
              <p className="mt-4 text-3xl font-extrabold tracking-tight">
                {formatINR(Number(form.amount) > 0 ? Number(form.amount) : 0)}
              </p>
              <div className="mt-2">
                <StatusBadge status="Pending" size="md" />
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Submitted By</span>
                <span className="font-semibold text-slate-900 dark:text-white truncate">
                  {profile.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Category</span>
                {form.category ? (
                  <CategoryBadge category={form.category} />
                ) : (
                  <span className="text-slate-400">Not selected</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Department
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {form.department || 'Not selected'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Expense Date
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {form.date ? formatDate(form.date) : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Receipt File</span>
                <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[160px]">
                  {receipt ? receipt.name : 'None attached'}
                </span>
              </div>
            </div>
          </div>

          <div className="card p-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <h4 className="text-sm font-bold text-navy-950 dark:text-white">
              Reimbursement Guidelines
            </h4>
            <ul className="space-y-2 list-disc list-inside leading-relaxed">
              <li>Attach clear GST tax invoices rather than proforma quotes.</li>
              <li>Ensure the selected department matches the correct cost center.</li>
              <li>Amounts are logged in Indian Rupees (INR / ₹).</li>
              <li>
                Your request is assigned a unique ID (<code className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">EXP-YYYY-XXXX</code>) on submission.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
