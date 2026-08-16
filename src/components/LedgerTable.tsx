import React, { useState } from 'react';
import { LedgerEntry } from '../types';
import { formatCurrencyAmount, formatDisplayDate } from '../utils/formatters';
import { Database, FileText, RefreshCw, Layers } from 'lucide-react';

interface LedgerTableProps {
  entries: LedgerEntry[];
  isLoading: boolean;
  onRefresh: () => void;
  storageSource?: string;
}

export const LedgerTable: React.FC<LedgerTableProps> = ({
  entries,
  isLoading,
  onRefresh,
  storageSource,
}) => {
  const [activeSourceModal, setActiveSourceModal] = useState<LedgerEntry | null>(null);

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 sm:p-6" id="section-ledger">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-zinc-900" id="ledger-title">
              Recent Ledger Entries
            </h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Persisted ledger records ordered with newest entries first.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {storageSource && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Database className="w-3 h-3 text-emerald-600" />
              <span>Storage: {storageSource === 'supabase' ? 'Supabase (Connected)' : 'Ledger Store'}</span>
            </div>
          )}

          <button
            id="btn-refresh-ledger"
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-zinc-50 hover:bg-zinc-100 rounded-md border border-zinc-200 transition-colors disabled:opacity-50"
            title="Refresh ledger"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {isLoading && entries.length === 0 ? (
        <div className="py-12 text-center text-zinc-400 text-sm">
          Loading ledger entries...
        </div>
      ) : entries.length === 0 ? (
        <div className="py-12 text-center border-2 border-dashed border-zinc-200 rounded-lg">
          <Layers className="w-8 h-8 mx-auto text-zinc-400 mb-2" />
          <p className="text-sm font-semibold text-zinc-700">No ledger entries yet</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
            Paste an invoice or click &quot;Load Example&quot; above, parse it, review the fields, and save it to populate the ledger.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" id="ledger-table">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-semibold uppercase text-zinc-500 bg-zinc-50/70">
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5">Vendor</th>
                <th className="py-3 px-3.5">Category</th>
                <th className="py-3 px-3.5 text-right">Amount</th>
                <th className="py-3 px-3.5 text-center">Traceability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-medium">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-zinc-50/80 transition-colors group">
                  <td className="py-3.5 px-3.5 text-zinc-600 whitespace-nowrap">
                    {formatDisplayDate(entry.date)}
                  </td>
                  <td className="py-3.5 px-3.5 text-zinc-900 font-semibold">
                    {entry.vendor}
                  </td>
                  <td className="py-3.5 px-3.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                      {entry.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-3.5 text-right font-bold text-zinc-900 whitespace-nowrap">
                    {formatCurrencyAmount(entry.amount, entry.currency)}
                  </td>
                  <td className="py-3.5 px-3.5 text-center">
                    {entry.source_text ? (
                      <button
                        type="button"
                        onClick={() => setActiveSourceModal(entry)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-zinc-500 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded transition-colors"
                        title="View original pasted invoice text"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Source</span>
                      </button>
                    ) : (
                      <span className="text-zinc-400 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Traceability Modal */}
      {activeSourceModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-3">
              <div>
                <h4 className="font-bold text-zinc-900 text-sm">
                  Traceability: Original Raw Text
                </h4>
                <p className="text-xs text-zinc-500">
                  {activeSourceModal.vendor} • {formatDisplayDate(activeSourceModal.date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSourceModal(null)}
                className="text-zinc-400 hover:text-zinc-700 text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>
            <pre className="p-3 bg-zinc-50 border border-zinc-200 rounded text-zinc-800 text-xs font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
              {activeSourceModal.source_text}
            </pre>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveSourceModal(null)}
                className="px-3.5 py-1.5 bg-zinc-900 text-white rounded text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
