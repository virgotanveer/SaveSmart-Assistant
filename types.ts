
export type ExpenseType = 'fixed' | 'varying';
export type Frequency = 'daily' | 'monthly' | 'one-time';
export type CurrencyCode = 'PKR' | 'USD' | 'EUR' | 'GBP';
export type PaymentMethod = 'cash' | 'credit' | 'online';
export type LedgerEntryType = 'payment' | 'accrual';

export interface LedgerEntry {
  id: string;
  timestamp: string;
  amount: number;
  details: string;
  paymentMethod: PaymentMethod;
  entryType: LedgerEntryType; // 'payment' reduces debt, 'accrual' increases debt
  receipt?: string; // base64 string
}

export interface Expense {
  id: string;
  name: string;
  baseAmount: number; // The recurring unit cost (e.g., 700 for milk)
  amount: number; // The total outstanding liability (accumulated)
  allocatedBudget: number;
  dueDate: string;
  type: ExpenseType;
  frequency: Frequency;
  details: string;
  paidAmount: number;
  isRecurring: boolean;
  category: string;
  ledger: LedgerEntry[];
  reminderDaysBefore: number;
  lastAccrualDate: string; // When the last "unit" was added to the total amount
}

export interface BudgetStats {
  totalSpent: number;
  totalAllocated: number;
  upcomingExpenses: number;
  savingsPotential: number;
  fixedLiabilities: number;
}

export interface UserSettings {
  currency: CurrencyCode;
  notificationsEnabled: boolean;
  defaultReminderDays: number;
  backupFrequency: 'none' | 'daily' | 'weekly';
  lastBackupDate?: string;
  googleDriveEnabled: boolean;
  lastGoogleDriveSync?: string;
  autoSyncToCloud: boolean;
}

export interface PlanningTodo {
  id: string;
  task: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface PurchasingItem {
  id: string;
  name: string;
  estimatedPrice: number;
  bought: boolean;
}

export type View = 'dashboard' | 'expenses' | 'insights' | 'add' | 'settings' | 'ledger' | 'planning';

export interface BackupData {
  expenses: Expense[];
  todos: PlanningTodo[];
  purchasing: PurchasingItem[];
  settings: UserSettings;
  version: string;
  exportDate: string;
}
