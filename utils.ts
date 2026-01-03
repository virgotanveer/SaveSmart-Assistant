
import { Expense, BudgetStats, CurrencyCode } from './types';
import { jsPDF } from 'jspdf';

export const formatCurrency = (amount: number, currency: CurrencyCode = 'PKR') => {
  try {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'PKR' ? 0 : 2,
    }).format(amount);
  } catch (e) {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

export const formatDate = (dateString: string) => {
  if (!dateString) return 'Not Set';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  
  // Format as MM/DD/YYYY as requested
  return new Intl.DateTimeFormat('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric'
  }).format(date);
};

export const calculateStats = (expenses: Expense[]): BudgetStats => {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  return expenses.reduce(
    (acc, exp) => {
      const expDate = new Date(exp.dueDate);
      const isCurrentMonth = expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
      
      acc.totalSpent += (exp.paidAmount || 0);
      acc.totalAllocated += (exp.allocatedBudget || 0);

      if (exp.type === 'fixed') {
        acc.fixedLiabilities += (exp.amount || 0);
      }

      if ((exp.paidAmount || 0) < (exp.amount || 0) && isCurrentMonth) {
        acc.upcomingExpenses += ((exp.amount || 0) - (exp.paidAmount || 0));
      }

      // Savings potential is difference between allocated and actual for varying expenses
      if (exp.type === 'varying' && isCurrentMonth) {
        const potential = Math.max(0, (exp.allocatedBudget || 0) - (exp.paidAmount || 0));
        acc.savingsPotential += potential;
      }

      return acc;
    },
    { totalSpent: 0, totalAllocated: 0, upcomingExpenses: 0, savingsPotential: 0, fixedLiabilities: 0 }
  );
};

export const getStatusColor = (expense: Expense) => {
  const remaining = (expense.amount || 0) - (expense.paidAmount || 0);
  if (remaining <= 0) return 'text-emerald-400';
  if ((expense.paidAmount || 0) > 0) return 'text-amber-400';
  return 'text-rose-400';
};

export const exportLedgerToPDF = async (expense: Expense, currency: CurrencyCode) => {
  try {
    const DocConstructor = (jsPDF as any).jsPDF || jsPDF;
    const doc = new DocConstructor();
    
    doc.setFontSize(22);
    doc.text(`Expense Ledger: ${expense.name || 'Unnamed Expense'}`, 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Category: ${expense.category || 'General'}`, 20, 30);
    doc.text(`Frequency: ${expense.frequency || 'N/A'}`, 20, 36);
    doc.text(`Total Amount: ${formatCurrency(expense.amount || 0, currency)}`, 20, 42);
    doc.text(`Paid Amount: ${formatCurrency(expense.paidAmount || 0, currency)}`, 20, 48);
    
    doc.line(20, 55, 190, 55);
    
    doc.setFontSize(14);
    doc.text('Transaction History', 20, 65);
    
    let y = 75;
    doc.setFontSize(10);
    const ledger = expense.ledger || [];
    
    if (ledger.length === 0) {
      doc.text('No transactions recorded.', 20, y);
    } else {
      ledger.forEach((entry, index) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        const dateStr = entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'N/A';
        const method = (entry.paymentMethod || 'N/A').toUpperCase();
        
        doc.text(`${index + 1}. ${dateStr}`, 20, y);
        doc.text(`Details: ${entry.details || 'N/A'} (${method})`, 20, y + 5);
        doc.text(`Amount: ${formatCurrency(entry.amount || 0, currency)}`, 150, y + 5);
        y += 15;
        doc.line(20, y - 5, 190, y - 5);
      });
    }
    
    const fileName = (expense.name || 'Ledger').replace(/\s+/g, '_');
    doc.save(`${fileName}_Ledger.pdf`);
    return true;
  } catch (error) {
    console.error("PDF Export Error:", error);
    throw error;
  }
};
