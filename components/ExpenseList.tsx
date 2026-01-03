
import React, { useState } from 'react';
import { Expense, CurrencyCode } from '../types';
import { formatCurrency, formatDate } from '../utils';
import { Search, Trash2, BookOpen, ArrowUpRight, PlusCircle, Repeat, Calendar } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  currency: CurrencyCode;
  onDelete: (id: string) => void;
  onUpdate: (expense: Expense) => void;
  onOpenLedger: (expense: Expense, startWithAdd?: boolean) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, currency, onDelete, onUpdate, onOpenLedger }) => {
  const [filter, setFilter] = useState<'all' | 'fixed' | 'varying' | 'recurring'>('all');
  const [search, setSearch] = useState('');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filtered = expenses.filter(e => {
    const matchesFilter = 
      filter === 'all' || 
      (filter === 'recurring' ? e.isRecurring : e.type === filter);
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-20">
      <div className="bg-slate-900 rounded-2xl p-4 android-shadow border border-slate-800 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            placeholder="Search items..."
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {(['all', 'fixed', 'varying', 'recurring'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest transition-colors whitespace-nowrap border ${
                filter === f ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(exp => {
          const outstanding = exp.amount - exp.paidAmount;
          const isOverdue = outstanding > 0 && new Date(exp.dueDate) < today;

          return (
            <div 
              key={exp.id} 
              className={`bg-slate-900 rounded-2xl p-4 android-shadow border transition-all duration-300 flex flex-col gap-3 ${
                isOverdue ? 'border-rose-500/30 ring-1 ring-rose-500/10' : 'border-slate-800'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <div className={`mt-1.5 w-2 h-2 rounded-full ${exp.type === 'fixed' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                  <div>
                    <h4 className="font-bold text-slate-200 text-sm">{exp.name}</h4>
                    <div className="flex items-center gap-1 mt-0.5 text-[9px] text-slate-500 font-black uppercase tracking-widest">
                      <Repeat size={10} className="text-emerald-500" />
                      {formatCurrency(exp.baseAmount, currency)} / {exp.frequency}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-black text-sm ${outstanding > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {formatCurrency(exp.amount, currency)}
                  </p>
                  <p className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Total Liability</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[8px] font-black uppercase tracking-widest">
                  <span className="text-slate-500">PAID: {formatCurrency(exp.paidAmount, currency)}</span>
                  <span className={outstanding > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                    {outstanding > 0 ? `OWED: ${formatCurrency(outstanding, currency)}` : 'SETTLED'}
                  </span>
                </div>
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${outstanding > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, (exp.paidAmount / (exp.amount || 1)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-800/50">
                <div className="flex items-center gap-1.5">
                    <Calendar size={12} className="text-slate-600" />
                    <div className="flex flex-col">
                       <span className="text-[8px] text-slate-600 font-black uppercase">Next Deadline</span>
                       <span className="text-[10px] font-bold text-slate-400">
                         {formatDate(exp.dueDate)}
                       </span>
                    </div>
                </div>
                
                <div className="flex gap-2">
                  {outstanding > 0 && (
                    <button 
                      onClick={() => onOpenLedger(exp, true)}
                      className="flex items-center gap-1 text-[9px] font-black px-3 py-1.5 rounded-xl border bg-emerald-600/10 text-emerald-400 border-emerald-500/20 uppercase tracking-widest transition-all active:scale-95"
                    >
                      <PlusCircle size={14} /> Pay
                    </button>
                  )}
                  <button 
                    onClick={() => onOpenLedger(exp)}
                    className="p-2 text-slate-500 hover:text-emerald-400 transition-colors"
                  >
                    <ArrowUpRight size={18} />
                  </button>
                  <button 
                    onClick={() => onDelete(exp.id)}
                    className="p-2 text-slate-800 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
