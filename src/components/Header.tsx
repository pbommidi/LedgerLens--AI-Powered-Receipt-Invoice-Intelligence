import React from 'react';
import { ReceiptText, Layers, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onToggleArchitecture?: () => void;
  showArchitecture?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleArchitecture, showArchitecture }) => {
  return (
    <header className="border-b border-zinc-200 bg-white" id="app-header">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-sm">
                <ReceiptText className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-zinc-900 tracking-tight" id="header-title">
                  Receipt / Invoice Parser
                </h1>
                <p className="text-sm text-zinc-500 mt-0.5" id="header-subtitle">
                  Turn raw receipts and invoices into structured ledger entries.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-100 text-xs text-zinc-600 border border-zinc-200 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Human-in-the-Loop Review</span>
            </div>

            {onToggleArchitecture && (
              <button
                id="btn-toggle-architecture"
                onClick={onToggleArchitecture}
                type="button"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  showArchitecture
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{showArchitecture ? 'Hide Architecture' : 'FDE Architecture'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
