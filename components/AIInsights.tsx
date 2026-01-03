
import React, { useState, useEffect } from 'react';
import { Expense } from '../types';
import { getSavingInsights } from '../services/gemini';
import { BrainCircuit, Sparkles, RefreshCcw } from 'lucide-react';

interface AIInsightsProps {
  expenses: Expense[];
}

export const AIInsights: React.FC<AIInsightsProps> = ({ expenses }) => {
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    const text = await getSavingInsights(expenses);
    setInsights(text);
    setLoading(false);
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
      <div className="bg-emerald-700 rounded-3xl p-6 text-white android-shadow border border-emerald-600/50 flex items-center gap-4">
        <div className="p-3 bg-white/10 rounded-2xl">
          <BrainCircuit size={32} />
        </div>
        <div>
          <h2 className="text-xl font-bold">Smart Advisor</h2>
          <p className="text-emerald-100/70 text-xs">AI-driven liability management</p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-3xl p-6 android-shadow border border-slate-800 relative min-h-[350px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(16,185,129,0.3)]"></div>
            <p className="text-slate-500 text-sm animate-pulse">Running financial simulations...</p>
          </div>
        ) : (
          <div className="prose prose-invert max-w-none prose-sm">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-1 bg-emerald-500/10 rounded-lg">
                <Sparkles className="text-emerald-400" size={18} />
              </div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Strategy Engine Output</span>
            </div>
            <div className="text-slate-300 whitespace-pre-line leading-relaxed text-sm">
              {insights}
            </div>
            <button 
              onClick={fetchInsights}
              className="mt-10 flex items-center gap-2 text-emerald-400 text-xs font-bold hover:bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20 transition-all"
            >
              <RefreshCcw size={14} /> REFRESH ANALYSIS
            </button>
          </div>
        )}
      </div>

      <div className="bg-slate-800/40 rounded-3xl p-6 text-slate-400 android-shadow border border-slate-700/50">
        <h3 className="font-bold text-slate-300 mb-2 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Pro Tip
        </h3>
        <p className="text-sm italic leading-relaxed">
          "Pay your fixed liabilities first. It reduces psychological stress and lets you clearly see the actual capital available for daily needs."
        </p>
      </div>
    </div>
  );
};
