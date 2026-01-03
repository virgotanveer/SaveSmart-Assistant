
import React, { useState, useEffect } from 'react';
import { Expense, CurrencyCode, LedgerEntry, PaymentMethod, LedgerEntryType } from '../types';
import { formatCurrency, exportLedgerToPDF } from '../utils';
import { X, Plus, Calendar, Receipt, Download, Image as ImageIcon, Trash2, BookOpen, CreditCard, Banknote, Globe, Loader2, ArrowLeft, ShoppingCart, CheckCircle2 } from 'lucide-react';

interface LedgerViewProps {
  expense: Expense;
  currency: CurrencyCode;
  onClose: () => void;
  onAddEntry: (amount: number, details: string, method: PaymentMethod, entryType: LedgerEntryType, receipt?: string) => void;
  onDeleteEntry: (entryId: string) => void;
  initialAddMode?: boolean;
}

export const LedgerView: React.FC<LedgerViewProps> = ({ expense, currency, onClose, onAddEntry, onDeleteEntry, initialAddMode = false }) => {
  const [isAdding, setIsAdding] = useState(initialAddMode);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [newAmount, setNewAmount] = useState('');
  const [newDetails, setNewDetails] = useState('');
  const [newMethod, setNewMethod] = useState<PaymentMethod>('online');
  const [newType, setNewType] = useState<LedgerEntryType>('payment');
  const [newReceipt, setNewReceipt] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (initialAddMode) {
      setIsAdding(true);
      const remaining = (expense.amount || 0) - (expense.paidAmount || 0);
      setNewAmount(remaining.toString());
    }
  }, [initialAddMode, expense.amount, expense.paidAmount]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewReceipt(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await exportLedgerToPDF(expense, currency);
    } catch (err) {
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(newAmount);
    if (isNaN(amt) || amt <= 0) return;
    
    const defaultDetails = newType === 'payment' 
      ? `Payment for ${expense.name}` 
      : `Extra purchase for ${expense.name}`;
      
    onAddEntry(amt, newDetails || defaultDetails, newMethod, newType, newReceipt);
    
    setNewAmount('');
    setNewDetails('');
    setNewMethod('online');
    setNewReceipt(undefined);
    setIsAdding(false);
  };

  const getMethodIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'cash': return <Banknote size={16} className="text-emerald-400" />;
      case 'credit': return <CreditCard size={16} className="text-amber-400" />;
      case 'online': return <Globe size={16} className="text-blue-400" />;
    }
  };

  const remainingBalance = (expense.amount || 0) - (expense.paidAmount || 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col animate-in slide-in-from-right duration-300">
      <div className="p-6 border-b border-slate-900 flex justify-between items-center bg-slate-900">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-100">{expense.name}</h2>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Transaction Ledger</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleDownload}
            disabled={isGeneratingPdf}
            className={`p-2 bg-slate-800 rounded-full text-emerald-400 transition-all ${isGeneratingPdf ? 'opacity-50' : 'hover:text-emerald-300 active:scale-95'}`}
          >
            {isGeneratingPdf ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
          </button>
        </div>
      </div>

      {/* Header Stats */}
      <div className="p-6 grid grid-cols-2 gap-4 bg-slate-900/50">
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Total Liability</p>
          <p className="text-lg font-bold text-slate-200">{formatCurrency(expense.amount, currency)}</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Paid Amount</p>
          <p className="text-lg font-bold text-emerald-400">{formatCurrency(expense.paidAmount, currency)}</p>
        </div>
        <div className="col-span-2 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex justify-between items-center bg-gradient-to-br from-slate-900 to-slate-800">
          <div>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Outstanding Balance</p>
            <p className={`text-2xl font-black ${remainingBalance > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {formatCurrency(remainingBalance, currency)}
            </p>
          </div>
          {!isAdding && (
            <div className="flex gap-2">
               <button 
                onClick={() => { setIsAdding(true); setNewType('accrual'); }}
                className="bg-amber-600/10 text-amber-500 border border-amber-500/20 px-4 py-3 rounded-2xl text-xs font-bold flex flex-col items-center gap-1 active:scale-95 transition-transform"
              >
                <ShoppingCart size={18} />
                <span>LOG EXTRA</span>
              </button>
              <button 
                onClick={() => { setIsAdding(true); setNewType('payment'); }}
                className="bg-emerald-600 text-white px-4 py-3 rounded-2xl text-xs font-bold flex flex-col items-center gap-1 shadow-lg shadow-emerald-900/20 active:scale-95 transition-transform"
              >
                <Plus size={18} />
                <span>PAYMENT</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {isAdding && (
          <form onSubmit={handleSubmit} className={`bg-slate-900 p-6 rounded-3xl border space-y-5 animate-in fade-in zoom-in-95 duration-200 ${newType === 'payment' ? 'border-emerald-500/30' : 'border-amber-500/30'}`}>
            <div className="flex justify-between items-center">
               <h3 className={`text-xs font-black uppercase tracking-[0.2em] ${newType === 'payment' ? 'text-emerald-400' : 'text-amber-400'}`}>
                 {newType === 'payment' ? 'Record New Payment' : 'Log Extra Purchase'}
               </h3>
               <button type="button" onClick={() => setIsAdding(false)} className="text-slate-600 hover:text-slate-400">
                 <X size={20} />
               </button>
            </div>

            {/* Entry Type Toggle inside form */}
            <div className="flex p-1 bg-slate-800 rounded-2xl border border-slate-700">
              <button 
                type="button"
                onClick={() => setNewType('payment')}
                className={`flex-1 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all flex items-center justify-center gap-2 ${newType === 'payment' ? 'bg-slate-700 text-emerald-400 border border-emerald-500/20 shadow-sm' : 'text-slate-500'}`}
              >
                <Plus size={12} /> PAYMENT
              </button>
              <button 
                type="button"
                onClick={() => setNewType('accrual')}
                className={`flex-1 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all flex items-center justify-center gap-2 ${newType === 'accrual' ? 'bg-slate-700 text-amber-400 border border-amber-500/20 shadow-sm' : 'text-slate-500'}`}
              >
                <ShoppingCart size={12} /> EXTRA BUY
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Amount</label>
                <div className="relative">
                   <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                     {currency}
                   </div>
                   <input 
                    autoFocus
                    required
                    type="number" 
                    step="0.01"
                    className={`w-full bg-slate-800 border-none rounded-2xl pl-16 pr-4 py-4 text-xl font-bold focus:ring-2 outline-none transition-colors ${newType === 'payment' ? 'text-emerald-400 focus:ring-emerald-500' : 'text-amber-400 focus:ring-amber-500'}`}
                    placeholder="0.00"
                    value={newAmount}
                    onChange={e => setNewAmount(e.target.value)}
                  />
                </div>
              </div>

              {newType === 'payment' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Payment Method</label>
                  <div className="flex gap-2">
                    {(['online', 'cash', 'credit'] as PaymentMethod[]).map(method => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setNewMethod(method)}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-black border flex flex-col items-center justify-center gap-1.5 transition-all ${
                          newMethod === method 
                            ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                            : 'bg-slate-800 border-slate-700 text-slate-500'
                        }`}
                      >
                        {method === 'cash' && <Banknote size={20} />}
                        {method === 'credit' && <CreditCard size={20} />}
                        {method === 'online' && <Globe size={20} />}
                        {method.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Details & References</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-800 border-none rounded-2xl p-4 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none"
                  placeholder={newType === 'payment' ? "Transaction ID, Note" : "e.g. Extra 2 Liters of Milk"}
                  value={newDetails}
                  onChange={e => setNewDetails(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Attachment (Optional)</label>
                <label className="w-full bg-slate-800 border-2 border-dashed border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-slate-500 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all">
                  {newReceipt ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="relative">
                        <img src={newReceipt} alt="Receipt preview" className="w-16 h-16 object-cover rounded-lg border border-emerald-500" />
                        <div className="absolute -top-1 -right-1 bg-emerald-500 rounded-full p-0.5">
                           <CheckCircle2 size={12} className="text-white fill-white" />
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400">DOC ATTACHED</span>
                    </div>
                  ) : (
                    <>
                      <div className="p-3 bg-slate-700/50 rounded-full">
                        <Receipt size={24} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest">Upload Receipt Image</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              </div>
            </div>

            <div className="pt-2">
              <button 
                type="submit"
                className={`w-full py-4 rounded-2xl font-black text-sm tracking-widest shadow-lg active:scale-[0.98] transition-all text-white ${newType === 'payment' ? 'bg-emerald-600 shadow-emerald-900/30' : 'bg-amber-600 shadow-amber-900/30'}`}
              >
                {newType === 'payment' ? 'SAVE PAYMENT' : 'ADD TO LIABILITY'}
              </button>
            </div>
          </form>
        )}

        <div className="flex justify-between items-center px-1 mb-2">
           <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Transaction History</h3>
           <div className="h-[1px] flex-1 bg-slate-800 ml-4" />
        </div>

        <div className="space-y-3">
          {expense.ledger && expense.ledger.length > 0 ? (
            expense.ledger.slice().reverse().map(entry => {
              const isPayment = (entry as any).entryType !== 'accrual';
              
              return (
                <div key={entry.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex justify-between items-center group relative overflow-hidden">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    !isPayment ? 'bg-amber-500' :
                    entry.paymentMethod === 'cash' ? 'bg-emerald-500' : 
                    entry.paymentMethod === 'credit' ? 'bg-slate-400' : 'bg-blue-500'
                  }`} />

                  <div className="flex gap-4">
                    <div className="w-10 h-10 bg-slate-800/80 rounded-xl flex items-center justify-center">
                      {!isPayment ? <ShoppingCart size={16} className="text-amber-400" /> : getMethodIcon(entry.paymentMethod)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-200 text-sm truncate max-w-[140px]">{entry.details}</p>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                        <Calendar size={10} />
                        <span>{new Date(entry.timestamp).toLocaleDateString()}</span>
                        <span className="opacity-30">|</span>
                        <span className={`font-bold uppercase tracking-tighter text-[8px] ${!isPayment ? 'text-amber-500/80' : 'text-slate-400'}`}>
                          {!isPayment ? 'EXTRA COST' : entry.paymentMethod}
                        </span>
                      </div>
                      {entry.receipt && (
                        <button 
                          onClick={() => window.open(entry.receipt)}
                          className="mt-2 flex items-center gap-1 text-[10px] text-emerald-400 font-bold hover:underline bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10"
                        >
                          <ImageIcon size={12} /> VIEW PROOF
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div>
                      <p className={`font-black text-sm ${!isPayment ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {isPayment ? '-' : '+'}{formatCurrency(entry.amount, currency)}
                      </p>
                      <div className="flex items-center justify-end gap-1 text-[8px] text-slate-500 uppercase font-black">
                         <span>{isPayment ? 'PAID' : 'ADDED'}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => onDeleteEntry(entry.id)}
                      className="p-2 text-slate-700 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 text-slate-700 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
              <BookOpen size={40} className="mx-auto mb-3 opacity-10" />
              <p className="text-xs font-bold uppercase tracking-widest opacity-40">No transactions yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
