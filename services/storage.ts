
import { Expense, PlanningTodo, PurchasingItem } from '../types';

const STORAGE_KEY = 'savesmart_expenses_v1';
const PLANNING_KEY = 'savesmart_planning_v1';

export const saveExpenses = (expenses: Expense[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
};

const processAccruals = (expenses: Expense[]): Expense[] => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return expenses.map(exp => {
    if (!exp.isRecurring || exp.frequency === 'one-time') return exp;

    const last = new Date(exp.lastAccrualDate || exp.dueDate);
    const lastDay = new Date(last.getFullYear(), last.getMonth(), last.getDate());
    
    let unitsToAdd = 0;

    if (exp.frequency === 'daily') {
      const diffTime = today.getTime() - lastDay.getTime();
      unitsToAdd = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    } else if (exp.frequency === 'monthly') {
      const months = (today.getFullYear() - lastDay.getFullYear()) * 12 + (today.getMonth() - lastDay.getMonth());
      unitsToAdd = Math.max(0, months);
    }

    if (unitsToAdd > 0) {
      const updatedAccrualDate = new Date(lastDay);
      const updatedDueDate = new Date(exp.dueDate);

      if (exp.frequency === 'daily') {
        updatedAccrualDate.setDate(updatedAccrualDate.getDate() + unitsToAdd);
        updatedDueDate.setDate(updatedDueDate.getDate() + unitsToAdd);
      } else if (exp.frequency === 'monthly') {
        updatedAccrualDate.setMonth(updatedAccrualDate.getMonth() + unitsToAdd);
        updatedDueDate.setMonth(updatedDueDate.getMonth() + unitsToAdd);
      }

      return {
        ...exp,
        amount: exp.amount + (unitsToAdd * exp.baseAmount),
        dueDate: updatedDueDate.toISOString().split('T')[0],
        lastAccrualDate: updatedAccrualDate.toISOString()
      };
    }

    return exp;
  });
};

export const loadExpenses = (): Expense[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  let expenses: Expense[];
  
  if (!data) {
    expenses = defaultExpenses;
  } else {
    const parsed = JSON.parse(data);
    expenses = parsed.map((e: any) => ({ 
      ...e, 
      baseAmount: e.baseAmount ?? e.amount,
      lastAccrualDate: e.lastAccrualDate ?? e.dueDate,
      ledger: (e.ledger || []).map((entry: any) => ({
        ...entry,
        paymentMethod: entry.paymentMethod || 'online',
        entryType: entry.entryType || 'payment' // Default existing entries to payment
      })),
      reminderDaysBefore: e.reminderDaysBefore ?? 1
    }));
  }

  const processed = processAccruals(expenses);
  if (JSON.stringify(processed) !== JSON.stringify(expenses)) {
    saveExpenses(processed);
  }
  return processed;
};

export const savePlanningData = (todos: PlanningTodo[], purchasing: PurchasingItem[]) => {
  localStorage.setItem(PLANNING_KEY, JSON.stringify({ todos, purchasing }));
};

export const loadPlanningData = (): { todos: PlanningTodo[], purchasing: PurchasingItem[] } => {
  const data = localStorage.getItem(PLANNING_KEY);
  if (!data) return { todos: [], purchasing: [] };
  return JSON.parse(data);
};

const defaultExpenses: Expense[] = [
  {
    id: 'milk-daily',
    name: 'Daily Milk Delivery',
    baseAmount: 700,
    amount: 2300, // 1600 arrears + 700 initial day cost
    allocatedBudget: 22000,
    dueDate: new Date().toISOString().split('T')[0],
    type: 'fixed',
    frequency: 'daily',
    details: 'Fresh milk from local dairy',
    paidAmount: 0,
    isRecurring: true,
    category: 'Groceries',
    ledger: [],
    reminderDaysBefore: 0,
    lastAccrualDate: new Date().toISOString()
  }
];
