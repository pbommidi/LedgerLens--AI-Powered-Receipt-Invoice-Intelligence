import React, { useRef } from 'react';
import { EXAMPLE_INVOICES } from '../data/examples';
import { getSampleStarbucksReceiptDataUrl } from '../data/sampleReceiptImage';
import { UploadedImageInfo, InputMode } from '../types';
import {
  Sparkles,
  Loader2,
  FileCode,
  RotateCcw,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Trash2,
  CheckCircle2,
} from 'lucide-react';

interface InputSectionProps {
  inputMode: InputMode;
  setInputMode: (mode: InputMode) => void;
  rawText: string;
  setRawText: (text: string) => void;
  uploadedImage: UploadedImageInfo | null;
  setUploadedImage: (img: UploadedImageInfo | null) => void;
  onParse: () => void;
  isParsing: boolean;
  inputError: string | null;
  setInputError: (error: string | null) => void;
}

export const InputSection: React.FC<InputSectionProps> = ({
  inputMode,
  setInputMode,
  rawText,
  setRawText,
  uploadedImage,
  setUploadedImage,
  onParse,
  isParsing,
  inputError,
  setInputError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLoadExampleText = (text: string) => {
    setRawText(text);
    setInputError(null);
  };

  const handleClearText = () => {
    setRawText('');
    setInputError(null);
  };

  const handleLoadSampleImage = () => {
    const dataUrl = getSampleStarbucksReceiptDataUrl();
    setUploadedImage({
      dataUrl,
      name: 'starbucks_receipt_16aug2026.png',
      size: 48200,
      type: 'image/png',
    });
    setInputError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so same file can be re-selected if removed
    e.target.value = '';

    // Validation: Supported types JPG, JPEG, PNG
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    const validExtensions = /\.(jpe?g|png)$/i;

    if (!validTypes.includes(file.type) && !validExtensions.test(file.name)) {
      setInputError('Please upload a JPG, JPEG, or PNG image.');
      return;
    }

    // Validation: File size limit 10 MB
    const maxSizeBytes = 10 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setInputError('Image is too large. Please upload an image smaller than 10 MB.');
      return;
    }

    setInputError(null);

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const dataUrl = loadEvt.target?.result as string;
      if (dataUrl) {
        setUploadedImage({
          dataUrl,
          name: file.name,
          size: file.size,
          type: file.type || 'image/jpeg',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setUploadedImage(null);
    setInputError(null);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const placeholderText = `Example:

AWS EMEA SARL
Invoice Date: 15 August 2026
Cloud Services
Subtotal: €220.00
VAT: €28.50
Total: €248.50`;

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 sm:p-6" id="section-input">
      {/* Top Header with Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 mb-5">
        <div>
          <h2 className="text-base font-bold text-zinc-900" id="add-receipt-title">
            Add Receipt / Invoice
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Choose whether to paste unstructured text or upload a receipt photo.
          </p>
        </div>

        {/* Tab Controls: [ Paste Text ] [ Upload Receipt ] */}
        <div className="flex items-center bg-zinc-100 p-1 rounded-lg border border-zinc-200" id="input-mode-tabs">
          <button
            id="tab-paste-text"
            type="button"
            onClick={() => {
              setInputMode('text');
              setInputError(null);
            }}
            disabled={isParsing}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all ${
              inputMode === 'text'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Paste Text</span>
          </button>

          <button
            id="tab-upload-receipt"
            type="button"
            onClick={() => {
              setInputMode('image');
              setInputError(null);
            }}
            disabled={isParsing}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all ${
              inputMode === 'image'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Upload Receipt</span>
          </button>
        </div>
      </div>

      {/* MODE 1: PASTE TEXT */}
      {inputMode === 'text' && (
        <div id="paste-text-pane">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <label htmlFor="receipt-textarea" className="block text-sm font-semibold text-zinc-900">
                Paste Receipt / Invoice Text
              </label>
              <p className="text-xs text-zinc-500 mt-0.5">
                Paste raw unstructured text copied from emails, invoices, or Slack messages.
              </p>
            </div>

            {/* Load Examples & Clear controls */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500 font-medium hidden sm:inline">Load Example:</span>
              {EXAMPLE_INVOICES.map((ex, idx) => (
                <button
                  key={ex.id}
                  id={`btn-example-${ex.id}`}
                  type="button"
                  onClick={() => handleLoadExampleText(ex.text)}
                  disabled={isParsing}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-md border border-zinc-200 transition-colors disabled:opacity-50"
                  title={ex.label}
                >
                  <FileCode className="w-3 h-3 text-zinc-500" />
                  <span>Ex {idx + 1}: {ex.id === 'aws' ? 'AWS' : ex.id === 'google-workspace' ? 'Google' : 'Office Depot'}</span>
                </button>
              ))}

              {rawText && (
                <button
                  id="btn-clear-input"
                  type="button"
                  onClick={handleClearText}
                  disabled={isParsing}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors disabled:opacity-50"
                  title="Clear input"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <textarea
              id="receipt-textarea"
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                if (inputError) setInputError(null);
              }}
              disabled={isParsing}
              placeholder={placeholderText}
              rows={7}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50/50 p-3.5 text-sm text-zinc-900 font-mono focus:bg-white focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 transition-all resize-y disabled:opacity-60"
            />
          </div>
        </div>
      )}

      {/* MODE 2: UPLOAD RECEIPT */}
      {inputMode === 'image' && (
        <div id="upload-receipt-pane">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900" id="upload-heading">
                Upload Receipt / Invoice
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Upload a photo or screenshot of a physical receipt or digital invoice.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-load-sample-receipt-image"
                type="button"
                onClick={handleLoadSampleImage}
                disabled={isParsing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-md border border-emerald-200 transition-colors disabled:opacity-50"
                title="Load realistic Starbucks coffee receipt image"
              >
                <Sparkles className="w-3 h-3 text-emerald-600" />
                <span>Load Sample (Starbucks €8.50)</span>
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload-input"
          />

          {!uploadedImage ? (
            /* Upload Drop Area / Button */
            <div
              onClick={() => !isParsing && fileInputRef.current?.click()}
              className="border-2 border-dashed border-zinc-300 hover:border-emerald-500 rounded-xl p-8 text-center cursor-pointer bg-zinc-50/50 hover:bg-zinc-50 transition-all group"
              id="drop-zone-upload"
            >
              <div className="w-12 h-12 rounded-full bg-zinc-100 group-hover:bg-emerald-50 text-zinc-500 group-hover:text-emerald-600 flex items-center justify-center mx-auto mb-3 transition-colors">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-zinc-800">
                Click to <span className="text-emerald-600 underline underline-offset-2">Choose Image</span>
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Supported: JPG, JPEG, PNG (Max 10 MB, 1 image at a time)
              </p>
            </div>
          ) : (
            /* Image Preview Card */
            <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-4" id="uploaded-receipt-preview-card">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Uploaded Receipt
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="btn-change-image"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isParsing}
                    className="text-xs text-zinc-600 hover:text-zinc-900 font-medium px-2 py-1 bg-white hover:bg-zinc-100 border border-zinc-200 rounded transition-colors disabled:opacity-50"
                  >
                    Change Image
                  </button>
                  <button
                    id="btn-remove-image"
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isParsing}
                    className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800 font-medium px-2 py-1 bg-white hover:bg-rose-50 border border-rose-200 rounded transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-48 h-48 rounded-lg overflow-hidden border border-zinc-200 bg-white shadow-xs flex items-center justify-center p-1 relative flex-shrink-0">
                  <img
                    src={uploadedImage.dataUrl}
                    alt="Receipt preview"
                    className="max-h-full max-w-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex-1 w-full text-left">
                  <div className="p-3 bg-white rounded-lg border border-zinc-200 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-zinc-500 font-medium">File name:</span>
                      <span className="font-semibold text-zinc-900 truncate max-w-[180px] sm:max-w-xs">{uploadedImage.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 font-medium">File size:</span>
                      <span className="text-zinc-700">{formatFileSize(uploadedImage.size)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 font-medium">Format:</span>
                      <span className="text-zinc-700 uppercase">{uploadedImage.type.replace('image/', '')}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-2.5">
                    Ready for Gemini vision extraction. Click &quot;Parse Receipt&quot; to extract Amount, Vendor, Category, and Date.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Input Error Banner */}
      {inputError && (
        <div id="input-error-banner" className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-2">
          <span>⚠️ {inputError}</span>
        </div>
      )}

      {/* Bottom Action Row */}
      <div className="mt-5 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="text-xs text-zinc-500">
          {inputMode === 'text' ? (
            rawText.trim() ? (
              <span>{rawText.trim().split(/\r\n|\r|\n/).length} lines • {rawText.length} characters</span>
            ) : (
              <span>Ready for invoice text</span>
            )
          ) : uploadedImage ? (
            <span>1 receipt image selected ({formatFileSize(uploadedImage.size)})</span>
          ) : (
            <span>No image selected yet</span>
          )}
        </div>

        <button
          id="btn-parse-receipt"
          type="button"
          onClick={onParse}
          disabled={isParsing}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isParsing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{inputMode === 'image' ? 'Reading receipt...' : 'Parsing receipt...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Parse Receipt</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
