import React from 'react';
import { Sparkles, ArrowRight, Database, UserCheck, FileText, CheckCircle2 } from 'lucide-react';

export const ArchitectureReadout: React.FC = () => {
  const steps = [
    {
      step: '1',
      title: 'Paste Text or Upload Image',
      desc: 'Dual input: Unstructured text or photo/screenshot of receipt/invoice.',
      icon: FileText,
      tag: 'Input Options',
    },
    {
      step: '2',
      title: 'Gemini Extracts Fields',
      desc: 'Single-call structured JSON extraction for Vendor, Amount, Currency, Category, Date.',
      icon: Sparkles,
      tag: 'AI Extraction',
    },
    {
      step: '3',
      title: 'Human Review',
      desc: 'Finance user inspects and edits parsed fields before committing to ledger.',
      icon: UserCheck,
      tag: 'Human Review',
    },
    {
      step: '4',
      title: 'Supabase Storage',
      desc: 'Stores the approved record in ledger_entries table along with original source text.',
      icon: Database,
      tag: 'Persistence',
    },
    {
      step: '5',
      title: 'Ledger Updates',
      desc: 'Real-time updated ledger display ready for month-end reconciliation.',
      icon: CheckCircle2,
      tag: 'Output',
    },
  ];

  return (
    <div id="architecture-readout" className="bg-zinc-900 text-white rounded-xl p-5 sm:p-6 mb-8 border border-zinc-800 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-800 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              FDE Hackathon Readout
            </span>
            <h3 className="font-semibold text-zinc-100 text-base">How it works</h3>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Architecture decision: <span className="text-zinc-200 font-medium">AI extraction → Human review → Supabase persistence</span>.
            Financial records remain strictly human-verified.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
        {steps.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="bg-zinc-800/80 border border-zinc-700/60 rounded-lg p-3.5 flex flex-col justify-between relative"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold border border-emerald-500/30">
                    {item.step}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                    {item.tag}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-1.5">
                  <Icon className="w-4 h-4 text-zinc-300 flex-shrink-0" />
                  <h4 className="font-semibold text-sm text-zinc-100">{item.title}</h4>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>

              {index < steps.length - 1 && (
                <div className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-zinc-500">
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
