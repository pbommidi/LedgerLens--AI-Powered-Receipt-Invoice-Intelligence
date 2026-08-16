import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { ReviewCard } from './components/ReviewCard';
import { LedgerTable } from './components/LedgerTable';
import { ArchitectureReadout } from './components/ArchitectureReadout';
import { EditableReceipt, LedgerEntry, InputMode, UploadedImageInfo } from './types';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [rawText, setRawText] = useState<string>('');
  const [uploadedImage, setUploadedImage] = useState<UploadedImageInfo | null>(null);

  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  
  const [parsedData, setParsedData] = useState<EditableReceipt | null>(null);
  const [parsedSourceText, setParsedSourceText] = useState<string>('');
  
  const [inputError, setInputError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [isLoadingLedger, setIsLoadingLedger] = useState<boolean>(false);
  const [storageSource, setStorageSource] = useState<string>('local');
  const [showArchitecture, setShowArchitecture] = useState<boolean>(true);

  // Fetch recent ledger entries
  const fetchLedger = useCallback(async () => {
    setIsLoadingLedger(true);
    try {
      const res = await fetch('/api/ledger');
      if (res.ok) {
        const data = await res.json();
        setLedgerEntries(data.entries || []);
        if (data.source) {
          setStorageSource(data.source);
        }
      }
    } catch (err) {
      console.error('Failed to fetch ledger:', err);
    } finally {
      setIsLoadingLedger(false);
    }
  }, []);

  useEffect(() => {
    fetchLedger();
  }, [fetchLedger]);

  // Handle Parse Receipt (supports both text and image mode)
  const handleParse = async () => {
    setInputError(null);
    setGeneralError(null);
    setSuccessMessage(null);

    let requestBody: any = {};
    let sourceRecord = '';

    if (inputMode === 'text') {
      // Empty input validation for text
      if (!rawText.trim()) {
        setInputError('Please paste a receipt or invoice before parsing.');
        return;
      }
      requestBody = { text: rawText.trim() };
      sourceRecord = rawText.trim();
    } else {
      // Image mode validation
      if (!uploadedImage || !uploadedImage.dataUrl) {
        setInputError('Please upload a receipt or invoice image first.');
        return;
      }
      requestBody = {
        image: uploadedImage.dataUrl,
        mimeType: uploadedImage.type || 'image/jpeg',
      };
      sourceRecord = `[Uploaded Image: ${uploadedImage.name}]`;
    }

    setIsParsing(true);
    try {
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        const defaultErrMsg = inputMode === 'image'
          ? "We couldn't read this receipt. Please try another image or check that the receipt is clear."
          : "We couldn't parse this receipt. Please check the input and try again.";
        throw new Error(data.error || defaultErrMsg);
      }

      // Convert extracted data to editable form format (handles missing fields gracefully)
      const editable: EditableReceipt = {
        vendor: data.vendor || '',
        amount: data.amount != null ? String(data.amount) : '',
        currency: data.currency || 'EUR',
        category: data.category || '',
        date: data.date || '',
      };

      setParsedData(editable);
      setParsedSourceText(sourceRecord);
      setSuccessMessage('Receipt parsed successfully. Please review the details below before saving.');
      
      // Auto-dismiss success notification after 4s
      setTimeout(() => {
        setSuccessMessage((msg) => (msg?.startsWith('Receipt parsed') ? null : msg));
      }, 4000);
    } catch (err: any) {
      console.error('Parsing failure:', err);
      const fallbackMsg = inputMode === 'image'
        ? "We couldn't read this receipt. Please try another image or check that the receipt is clear."
        : "We couldn't parse this receipt. Please check the input and try again.";
      setGeneralError(err?.message || fallbackMsg);
    } finally {
      setIsParsing(false);
    }
  };

  // Handle Save to Ledger
  const handleSaveToLedger = async (formData: EditableReceipt) => {
    setIsSaving(true);
    setGeneralError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch('/api/ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendor: formData.vendor,
          amount: parseFloat(formData.amount),
          currency: formData.currency,
          category: formData.category,
          date: formData.date,
          source_text: parsedSourceText || (inputMode === 'text' ? rawText : `[Uploaded Image: ${uploadedImage?.name || 'receipt'}]`),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'The entry could not be saved. Please try again.');
      }

      setSuccessMessage(`Saved "${formData.vendor}" entry to ledger successfully.`);
      // Refresh ledger list
      await fetchLedger();

      // Reset parsed card & inputs after successful save
      setParsedData(null);
      setParsedSourceText('');
      if (inputMode === 'text') {
        setRawText('');
      } else {
        setUploadedImage(null);
      }

      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err: any) {
      console.error('Save to ledger failure:', err);
      // Keep parsed result visible so user does not lose their work!
      setGeneralError('The entry could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-100/70 text-zinc-900 font-sans pb-16">
      <Header
        showArchitecture={showArchitecture}
        onToggleArchitecture={() => setShowArchitecture(!showArchitecture)}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Architecture Readout (FDE section) */}
        {showArchitecture && <ArchitectureReadout />}

        {/* Global Notifications */}
        {generalError && (
          <div
            id="general-error-banner"
            className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <span>{generalError}</span>
            </div>
            <button
              onClick={() => setGeneralError(null)}
              className="text-xs text-rose-600 hover:text-rose-900 font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {successMessage && (
          <div
            id="success-banner"
            className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-center justify-between shadow-sm animate-in fade-in"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button
              onClick={() => setSuccessMessage(null)}
              className="text-xs text-emerald-700 hover:text-emerald-950 font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Input Section with Tab Selection (Paste Text & Upload Receipt) */}
        <div className="mb-6">
          <InputSection
            inputMode={inputMode}
            setInputMode={setInputMode}
            rawText={rawText}
            setRawText={setRawText}
            uploadedImage={uploadedImage}
            setUploadedImage={setUploadedImage}
            onParse={handleParse}
            isParsing={isParsing}
            inputError={inputError}
            setInputError={setInputError}
          />
        </div>

        {/* 2. Review Screen (Editable Parsed Result) */}
        {parsedData && (
          <div className="mb-6">
            <ReviewCard
              initialData={parsedData}
              onSave={handleSaveToLedger}
              isSaving={isSaving}
              sourceText={parsedSourceText}
            />
          </div>
        )}

        {/* 3. Recent Ledger Entries Table */}
        <div className="mt-8">
          <LedgerTable
            entries={ledgerEntries}
            isLoading={isLoadingLedger}
            onRefresh={fetchLedger}
            storageSource={storageSource}
          />
        </div>
      </main>
    </div>
  );
}
