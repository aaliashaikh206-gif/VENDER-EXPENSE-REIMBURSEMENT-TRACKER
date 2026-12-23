import { Download, FileImage, FileText, Paperclip } from 'lucide-react';
import { formatFileSize } from '../../utils/formatters';

export function ReceiptPreview({ receiptName, receiptType, receiptSize, receiptPreview, receiptNote }) {
  const isImage =
    receiptType?.startsWith('image/') || /\.(png|jpe?g|webp|svg)$/i.test(receiptName || '');
  const isPdf = receiptType === 'application/pdf' || /\.pdf$/i.test(receiptName || '');

  if (!receiptName) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-5 text-center">
        <Paperclip className="w-6 h-6 mx-auto text-slate-400 mb-1.5" />
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          No receipt file attached to this record.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50 dark:bg-slate-800/40">
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`shrink-0 p-2 rounded-lg ${
              isPdf
                ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                : 'bg-blue-50 text-royal-600 dark:bg-blue-950/60 dark:text-blue-300'
            }`}
          >
            {isPdf ? <FileText className="w-4 h-4" /> : <FileImage className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              {receiptName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isPdf ? 'PDF Document' : 'Image Receipt'} • {formatFileSize(receiptSize)}
            </p>
          </div>
        </div>

        {receiptPreview && (
          <a
            href={receiptPreview}
            download={receiptName}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal-600 hover:text-royal-700 dark:text-blue-400 px-2.5 py-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </a>
        )}
      </div>

      {isImage && receiptPreview ? (
        <div className="p-3 flex justify-center bg-slate-100/80 dark:bg-slate-950/60">
          <img
            src={receiptPreview}
            alt={receiptName}
            className="max-h-64 w-auto rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm object-contain bg-white"
          />
        </div>
      ) : isPdf && receiptPreview ? (
        <iframe
          src={receiptPreview}
          title={receiptName}
          className="w-full h-64 border-0 bg-white"
        />
      ) : (
        <div className="p-5 flex flex-col items-center justify-center text-center gap-1.5">
          <FileText className="w-9 h-9 text-slate-400" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {receiptName}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-xs">
            {isPdf
              ? 'PDF receipt attached and logged for audit review.'
              : 'Receipt file recorded (large file previews are not cached in browser storage).'}
          </p>
        </div>
      )}

      {receiptNote && (
        <div className="px-4 py-2.5 border-t border-slate-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 bg-white/60 dark:bg-slate-900/50">
          <span className="font-semibold text-slate-700 dark:text-slate-200">Receipt Note: </span>
          {receiptNote}
        </div>
      )}
    </div>
  );
}
