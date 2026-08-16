import React, { useState, useEffect } from 'react';
import { EditableReceipt } from '../types';
import { formatCurrencyAmount, formatDisplayDate } from '../utils/formatters';
import { CheckCircle, AlertCircle, Building2, Calendar, DollarSign, Tag, Save, Loader2, ArrowRight } from 'lucide-react';

interface ReviewCardProps {
  initialData: EditableReceipt;
  onSave: (data: EditableReceipt) => Promise<void>;
  isSaving: boolean;
  sourceText: string;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  initialData,
  onSave,
  isSaving,
  sourceText,
}) => {
  const [formData, setFormData] = useState<EditableReceipt>(initialData);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showSource, setShowSource] = useState<boolean>(false);

  // Sync state if initialData changes
  useEffect(() => {
    setFormData(initialData);
    setValidationError(null);
  }, [initialData]);

  const handleChange = (field: keyof EditableReceipt, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setValidationError(null);
  };

  const handleSaveClick = async () => {
    // Client-side Validation:
    // Required fields: Vendor, Amount, Category, Date
    // Amount must be numeric and > 0
    // Date must be a valid date
    if (!formData.vendor.trim()) {
      setValidationError('Please review the missing fields before saving. (Vendor is required)');
      return;
    }
    const num = parseFloat(formData.amount);
    if (!formData.amount.trim() || isNaN(num) || num <= 0) {
      setValidationError('Please review the missing fields before saving. (Amount must be a number greater than 0)');
      return;
    }
    if (!formData.category.trim()) {
      setValidationError('Please review the missing fields before saving. (Category is required)');
      return;
    }
    if (!formData.date.trim() || isNaN(new Date(formData.date).getTime())) {
      setValidationError('Please review the missing fields before saving. (A valid Date is required)');
      return;
    }

    setValidationError(null);
    await onSave(formData);
  };

  const commonCategories = [
    'Software',
    'Cloud Infrastructure',
    'Office Supplies',
    'Travel',
    'Professional Services',
    'Marketing',
    'Hardware',
  ];

  return (
    <div
      id="parsed-result-card"
      className="bg-white rounded-xl border-2 border-emerald-500/40 shadow-sm p-5 sm:p-6 mb-8 transition-all"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-100 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-zinc-900" id="parsed-result-title">
              Parsed Result
            </h2>
            <p className="text-xs text-zinc-500">
              Extracted via Gemini. Review and adjust values before persisting to ledger.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60 font-medium">
          <span>Human Review Step</span>
        </div>
      </div>

      {validationError && (
        <div
          id="validation-error-banner"
          className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Grid of editable fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Vendor */}
        <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200/80">
          <label htmlFor="field-vendor" className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 mb-1.5">
            <Building2 className="w-3.5 h-3.5 text-zinc-500" />
            <span>Vendor</span>
          </label>
          <input
            id="field-vendor"
            type="text"
            value={formData.vendor}
            onChange={(e) => handleChange('vendor', e.target.value)}
            placeholder="e.g. AWS EMEA SARL"
            className="w-full bg-white border border-zinc-300 rounded px-2.5 py-1.5 text-sm font-semibold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600"
          />
        </div>

        {/* Amount & Currency */}
        <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200/80">
          <label htmlFor="field-amount" className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 mb-1.5">
            <DollarSign className="w-3.5 h-3.5 text-zinc-500" />
            <span>Amount ({formData.currency || 'EUR'})</span>
          </label>
          <div className="flex gap-1.5">
            <input
              id="field-currency"
              type="text"
              value={formData.currency}
              onChange={(e) => handleChange('currency', e.target.value.toUpperCase())}
              placeholder="EUR"
              className="w-16 bg-white border border-zinc-300 rounded px-2 py-1.5 text-sm font-semibold text-zinc-700 text-center uppercase focus:outline-none focus:ring-1 focus:ring-emerald-600"
              maxLength={4}
            />
            <input
              id="field-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              placeholder="248.50"
              className="flex-1 bg-white border border-zinc-300 rounded px-2.5 py-1.5 text-sm font-bold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600"
            />
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 font-medium">
            Formatted: {formatCurrencyAmount(formData.amount, formData.currency)}
          </div>
        </div>

        {/* Category */}
        <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200/80">
          <label htmlFor="field-category" className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 mb-1.5">
            <Tag className="w-3.5 h-3.5 text-zinc-500" />
            <span>Category</span>
          </label>
          <input
            id="field-category"
            type="text"
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            placeholder="e.g. Software"
            className="w-full bg-white border border-zinc-300 rounded px-2.5 py-1.5 text-sm font-semibold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600"
          />
          {/* Quick suggestions */}
          <div className="flex flex-wrap gap-1 mt-1.5">
            {commonCategories.slice(0, 3).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleChange('category', cat)}
                className="text-[10px] px-1.5 py-0.5 bg-zinc-200/70 hover:bg-zinc-200 text-zinc-700 rounded transition-colors"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200/80">
          <label htmlFor="field-date" className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
            <span>Date (YYYY-MM-DD)</span>
          </label>
          <input
            id="field-date"
            type="date"
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
            className="w-full bg-white border border-zinc-300 rounded px-2.5 py-1.5 text-sm font-semibold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600"
          />
          <div className="text-[11px] text-zinc-500 mt-1 font-medium">
            Display: {formatDisplayDate(formData.date)}
          </div>
        </div>
      </div>

      {/* Collapsible raw source for traceability */}
      {sourceText && (
        <div className="mb-5 text-xs">
          <button
            type="button"
            onClick={() => setShowSource(!showSource)}
            className="text-zinc-500 hover:text-zinc-800 underline flex items-center gap-1 mb-1 font-medium"
          >
            <span>{showSource ? 'Hide original source text' : 'Show original source text'}</span>
          </button>
          {showSource && (
            <pre className="p-2.5 bg-zinc-100 rounded border border-zinc-200 text-zinc-700 font-mono text-[11px] whitespace-pre-wrap max-h-32 overflow-y-auto">
              {sourceText}
            </pre>
          )}
        </div>
      )}

      {/* Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-100">
        <div className="text-xs text-zinc-500">
          <span className="font-medium text-zinc-700">Financial safeguard:</span> Unsaved changes will be sent to Supabase on click.
        </div>

        <button
          id="btn-save-ledger"
          type="button"
          onClick={handleSaveClick}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving to Ledger...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4 text-emerald-400" />
              <span>Save to Ledger</span>
              <ArrowRight className="w-4 h-4 text-zinc-400" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
