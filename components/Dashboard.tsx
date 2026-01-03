
import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from 'recharts';
import { Expense, CurrencyCode } from '../types';
import { formatCurrency, calculateStats, formatDate } from '../utils';
import { TrendingUp, ArrowRight, Bell, Database, Cloud, RefreshCw } from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
  currency: CurrencyCode;
  onViewChange: (view: 'dashboard' | 'expenses' | 'insights' | 'add' | 'settings') => void;
  notificationsEnabled: boolean;
  lastBackupDate?: string;
  backupFrequency: 'none' | 'daily' | 'weekly';
  lastGoogleDriveSync?: string;
  isCloudConnected: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  expenses, 
  currency, 
  onViewChange, 
  notificationsEnabled,
  lastBackupDate,
  backupFrequency,
  lastGoogleDriveSync,
  isCloudConnected
}) => {
  const stats = calculateStats(expenses);
  
  const barData = [
    { name: 'Goal', amount: stats.totalAllocated },
    { name: 'Spent', amount: stats.totalSpent },
    { name: 'Saved', amount: stats.savingsPotential }
  ];

  const today = new Date();
  today.setHours(0,0,0,0);

  // Backup check
  const isBackupOverdue = () => {
    if (backupFrequency === 'none' || !lastBackupDate) return false;
    const last = new Date(lastBackupDate);
    const diff = (today.getTime() - last.getTime()) / (1000 * 3600 * 24);
    if (backupFrequency === 'daily' && diff >= 1) return true;
    if (backupFrequency === 'weekly' && diff >= 7) return true;
    return false;
  };

  const activeReminders = notificationsEnabled ? expenses.filter(exp => {
    if (exp.paidAmount >= exp.amount) return false;
    const dueDate = new Date(exp.dueDate);
    dueDate.setHours(0,0,0,0);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysUntilDue = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysUntilDue >= 0 && daysUntilDue <= exp.reminderDaysBefore;
  }) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Cloud & Local Backup Status */}
      <div className="grid grid-cols-2 gap-3">
        {isBackupOverdue() ? (
          <div className="bg-amber-500 rounded-2xl p-3 flex items-center justify-between shadow-lg shadow-amber-900/20 col-span-2">
            <div className="flex items-center gap-2 text-amber-950">
              <Database size={16} />
              <p className="text-[10px] font-black uppercase">Local Backup Overdue</p>
            </div>
            <button 
              onClick={() => onViewChange('settings')}
              className="bg-amber-950 text-amber-500 text-[9px] font-black px-3 py-1.5 rounded-lg"
            >
              RESOLVE
            </button>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex items-center gap-3">
            <div className={`p-1.5 rounded-lg ${isCloudConnected ? 'bg-blue-500/10' : 'bg-slate-800'}`}>
              <Cloud className={isCloudConnected ? 'text-blue-400' : 'text-slate-500'} size={14} />
            </div>
            <div>
              <p className="text-[8px] font-bold text-slate-500 uppercase">Cloud Sync</p>
              <p className={`text-[10px] font-black ${isCloudConnected ? 'text-blue-400' : 'text-slate-600'}`}>
                {isCloudConnected ? 'CONNECTED' : 'OFFLINE'}
              </p>
            </div>
          </div>
        )}
        
        {isCloudConnected && (
          <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex items-center gap-3">
            <div className="p-1.5 bg-emerald-500/10 rounded-lg">
              <RefreshCw className="text-emerald-400" size={14} />
            </div>
            <div className="overflow-hidden">
              <p className="text-[8px] font-bold text-slate-500 uppercase">Last Sync</p>
              <p className="text-[9px] font-black text-slate-400 truncate">
                {lastGoogleDriveSync ? new Date(lastGoogleDriveSync).toLocaleDateString() : 'NEVER'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Primary Stats Card */}
      <div className="bg-slate-900 rounded-3xl p-6 android-shadow border border-slate-800">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Savings Growth</p>
            <h2 className="text-3xl font-black text-emerald-400">{formatCurrency(stats.savingsPotential, currency)}</h2>
          </div>
          <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">
            <TrendingUp className="text-emerald-400" size={24} />
          </div>
        </div>
        
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden mb-4">
          <div 
            className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-all duration-1000" 
            style={{ width: `${Math.min(100, (stats.totalSpent / (stats.totalAllocated || 1)) * 100)}%` }} 
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-slate-800/30 rounded-2xl border border-slate-800">
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Total Paid</p>
            <p className="font-bold text-slate-200">{formatCurrency(stats.totalSpent, currency)}</p>
          </div>
          <div className="p-3 bg-slate-800/30 rounded-2xl border border-slate-800">
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Total Owed</p>
            <p className="font-bold text-rose-400">{formatCurrency(stats.upcomingExpenses, currency)}</p>
          </div>
        </div>
      </div>

      {/* Urgent Reminders */}
      {activeReminders.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Upcoming Deadlines</h3>
          {activeReminders.map(rem => (
            <div key={rem.id} className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-4 flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-slate-200">{rem.name}</p>
                <p className="text-[10px] text-rose-400 font-bold uppercase tracking-tighter">Due: {formatDate(rem.dueDate)}</p>
              </div>
              <button onClick={() => onViewChange('expenses')} className="text-rose-400 p-2">
                <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Summary Lists */}
      <div className="space-y-3 pb-8">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Liabilities</h3>
          <button onClick={() => onViewChange('expenses')} className="text-[9px] text-emerald-400 font-black">VIEW ALL</button>
        </div>
        
        {expenses.filter(e => e.type === 'fixed' && e.paidAmount < e.amount).slice(0, 3).map(exp => (
          <div key={exp.id} className="bg-slate-900 p-4 rounded-2xl flex items-center justify-between border border-slate-800">
            <div className="flex items-center gap-3">
               <div className="w-1 h-8 rounded-full bg-rose-500/40" />
               <div>
                 <p className="text-xs font-bold text-slate-200">{exp.name}</p>
                 <p className="text-[9px] text-slate-600 font-bold uppercase">{formatDate(exp.dueDate)}</p>
               </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-black text-slate-200">{formatCurrency(exp.amount - exp.paidAmount, currency)}</p>
              <p className="text-[8px] text-rose-400/80 font-black uppercase">Outstanding</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
