
import React, { useState } from 'react';
import { Expense, ExpenseType, Frequency } from '../types';
import { X, Save, Bell, HelpCircle, Calendar, Info } from 'lucide-react';

interface ExpenseFormProps {
  onSave: (expense: Omit<Expense, 'id'>) => void;
  onCancel: () => void;
  defaultReminderDays?: number;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ onSave, onCancel, defaultReminderDays = 1 }) => {
  const [formData, setFormData] = useState({
    name: '',
    baseAmount: '', 
    openingBalance: '', 
    budgetLimit: '', 
    dueDate: new Date().toISOString().split('T')[0],
    type: 'fixed' as ExpenseType,
    frequency: 'monthly' as Frequency,
    details: '',
    category: 'General',
    reminderDaysBefore: defaultReminderDays
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const unitCost = Number(formData.baseAmount) || 0;
    const arrears = Number(formData.openingBalance) || 0;
    
    onSave({
      name: formData.name,
      baseAmount: unitCost,
      amount: unitCost + arrears, 
      allocatedBudget: Number(formData.budgetLimit || (unitCost * (formData.frequency === 'daily' ? 30 : 1))),
      paidAmount: 0,
      dueDate: formData.dueDate,
      type: formData.type,
      frequency: formData.frequency,
      details: formData.details,
      isRecurring: formData.frequency !== 'one-time',
      category: formData.category,
      reminderDaysBefore: Number(formData.reminderDaysBefore),
      lastAccrualDate: new Date().toISOString(),
      ledger: []
    });
  };

  const totalLiability = (Number(formData.baseAmount) || 0) + (Number(formData.openingBalance) || 0);

  return (
    <div className="animate-in slide-in-from-bottom-full duration-300 fixed inset-0 z-50 bg-slate-950 flex flex-col">
      <div className="p-6 border-b border-slate-900 flex justify-between items-center bg-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Add Liability</h2>
          <p className="text-xs text-slate-500 font-medium">Auto-accrues based on frequency.</p>
        </div>
        <button onClick={onCancel} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-slate-200">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Item Name</label>
            <input 
              required
              type="text" 
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              placeholder="e.g., Milk Delivery"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider text-emerald-400 mb-2">Daily/Monthly Cost</label>
              <input 
                required
                type="number" 
                step="0.01"
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-emerald-400 font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="700"
                value={formData.baseAmount}
                onChange={e => setFormData({...formData, baseAmount: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider text-rose-400 mb-2">Arrears/Opening</label>
              <input 
                type="number" 
                step="0.01"
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-rose-400 focus:ring-2 focus:ring-rose-500 outline-none"
                placeholder="1600"
                value={formData.openingBalance}
                onChange={e => setFormData({...formData, openingBalance: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Frequency</label>
              <select 
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none appearance-none"
                value={formData.frequency}
                onChange={e => setFormData({...formData, frequency: e.target.value as Frequency})}
              >
                <option value="daily">Daily</option>
                <option value="monthly">Monthly</option>
                <option value="one-time">One-time</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Next Payment Due</label>
              <div className="relative">
                <Calendar size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
                <input 
                  type="date" 
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 pr-10 text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none appearance-none"
                  value={formData.dueDate}
                  onChange={e => setFormData({...formData, dueDate: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className={`p-5 rounded-3xl border border-dashed transition-all duration-500 ${totalLiability > 0 ? 'bg-rose-500/5 border-rose-500/30' : 'bg-slate-900/50 border-slate-800'}`}>
             <div className="flex items-center gap-2 mb-3">
                <Info size={14} className="text-slate-500" />
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Liability Breakdown</p>
             </div>
             <div className="flex justify-between items-end">
                <div>
                   <p className="text-[10px] text-slate-600 font-bold uppercase">Base ({formData.frequency}) + Arrears</p>
                   <p className="text-sm font-bold text-slate-300">
                     {Number(formData.baseAmount || 0)} + {Number(formData.openingBalance || 0)}
                   </p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] text-rose-500/80 font-black uppercase">Initial Total</p>
                   <p className="text-2xl font-black text-rose-400">
                     {totalLiability.toLocaleString()}
                   </p>
                </div>
             </div>
          </div>

          <div className="flex p-1 bg-slate-900 rounded-2xl border border-slate-800">
            <button 
              type="button"
              onClick={() => setFormData({...formData, type: 'fixed'})}
              className={`flex-1 py-3 rounded-xl text-[10px] font-black tracking-widest transition-all ${formData.type === 'fixed' ? 'bg-slate-800 text-rose-400 border border-rose-500/20' : 'text-slate-600'}`}
            >
              LIABILITY
            </button>
            <button 
              type="button"
              onClick={() => setFormData({...formData, type: 'varying'})}
              className={`flex-1 py-3 rounded-xl text-[10px] font-black tracking-widest transition-all ${formData.type === 'varying' ? 'bg-slate-800 text-emerald-400 border border-emerald-500/20' : 'text-slate-600'}`}
            >
              SAVINGS
            </button>
          </div>
        </div>

        <div className="pt-4 pb-12">
          <button 
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-2xl font-black text-sm tracking-[0.2em] shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Save size={20} /> START TRACKING
          </button>
        </div>
      </form>
    </div>
  );
};
