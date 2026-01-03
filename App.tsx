
import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseForm } from './components/ExpenseForm';
import { AIInsights } from './components/AIInsights';
import { Settings } from './components/Settings';
import { LedgerView } from './components/LedgerView';
import { Planning } from './components/Planning';
import { View, Expense, UserSettings, LedgerEntry, PaymentMethod, LedgerEntryType, PlanningTodo, PurchasingItem, BackupData } from './types';
import { loadExpenses, saveExpenses, loadPlanningData, savePlanningData } from './services/storage';

const APP_VERSION = '1.2.0';
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com'; // Placeholder, requires real Client ID
const DRIVE_FILE_NAME = 'savesmart_backup_cloud.json';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [activeExpenseId, setActiveExpenseId] = useState<string | null>(null);
  const [ledgerInitialAdd, setLedgerInitialAdd] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [todos, setTodos] = useState<PlanningTodo[]>([]);
  const [purchasing, setPurchasing] = useState<PurchasingItem[]>([]);
  
  const tokenClientRef = useRef<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('savesmart_settings');
    if (saved) return JSON.parse(saved);
    
    return {
      currency: 'PKR',
      notificationsEnabled: true,
      defaultReminderDays: 1,
      backupFrequency: 'weekly',
      lastBackupDate: new Date().toISOString(),
      googleDriveEnabled: false,
      autoSyncToCloud: false
    };
  });

  useEffect(() => {
    const gWindow = window as any;
    if (gWindow.google) {
      tokenClientRef.current = gWindow.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: (response: any) => {
          if (response.access_token) {
            setAccessToken(response.access_token);
            setSettings(s => ({ ...s, googleDriveEnabled: true }));
          }
        },
      });
    }

    const data = loadExpenses();
    const migration = data.map(e => ({
      ...e,
      reminderDaysBefore: e.reminderDaysBefore ?? settings.defaultReminderDays
    }));
    setExpenses(migration);

    const planData = loadPlanningData();
    setTodos(planData.todos);
    setPurchasing(planData.purchasing);
  }, []);

  useEffect(() => {
    localStorage.setItem('savesmart_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    savePlanningData(todos, purchasing);
    if (settings.autoSyncToCloud && accessToken) {
      handleCloudSync();
    }
  }, [todos, purchasing, expenses]);

  const handleCloudSync = async () => {
    if (!accessToken) {
      tokenClientRef.current?.requestAccessToken();
      return;
    }

    setIsSyncing(true);
    try {
      const backup: BackupData = {
        expenses,
        todos,
        purchasing,
        settings,
        version: APP_VERSION,
        exportDate: new Date().toISOString()
      };

      const searchRes = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=name='${DRIVE_FILE_NAME}' and trashed=false`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const searchData = await searchRes.json();
      const existingFile = searchData.files?.[0];

      const metadata = {
        name: DRIVE_FILE_NAME,
        mimeType: 'application/json',
      };

      const fileContent = JSON.stringify(backup);
      const boundary = 'foo_bar_baz';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const multipartBody = 
        `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}` +
        `${delimiter}Content-Type: application/json\r\n\r\n${fileContent}${closeDelimiter}`;

      let url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
      let method = 'POST';

      if (existingFile) {
        url = `https://www.googleapis.com/upload/drive/v3/files/${existingFile.id}?uploadType=multipart`;
        method = 'PATCH';
      }

      const syncRes = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartBody,
      });

      if (syncRes.ok) {
        setSettings(s => ({ ...s, lastGoogleDriveSync: new Date().toISOString() }));
      }
    } catch (error) {
      console.error('Cloud Sync Error:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConnectDrive = () => {
    tokenClientRef.current?.requestAccessToken();
  };

  const handleSaveExpense = (newExpData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...newExpData,
      id: Math.random().toString(36).substr(2, 9),
      ledger: newExpData.ledger || []
    };
    const updated = [...expenses, newExpense];
    setExpenses(updated);
    saveExpenses(updated);
    setView('expenses');
  };

  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter(e => e.id !== id);
    setExpenses(updated);
    saveExpenses(updated);
  };

  const handleUpdateExpense = (updatedExp: Expense) => {
    const updated = expenses.map(e => e.id === updatedExp.id ? updatedExp : e);
    setExpenses(updated);
    saveExpenses(updated);
  };

  const handleOpenLedger = (expense: Expense, startWithAdd: boolean = false) => {
    setActiveExpenseId(expense.id);
    setLedgerInitialAdd(startWithAdd);
    setView('ledger');
  };

  const handleAddLedgerEntry = (amount: number, details: string, method: PaymentMethod, entryType: LedgerEntryType, receipt?: string) => {
    if (!activeExpenseId) return;
    const expense = expenses.find(e => e.id === activeExpenseId);
    if (!expense) return;

    const newEntry: LedgerEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      amount,
      details,
      paymentMethod: method,
      entryType,
      receipt
    };

    const updatedExpense: Expense = {
      ...expense,
      // If payment, increase paidAmount. If accrual (extra purchase), increase total liability amount.
      paidAmount: entryType === 'payment' ? expense.paidAmount + amount : expense.paidAmount,
      amount: entryType === 'accrual' ? expense.amount + amount : expense.amount,
      ledger: [...(expense.ledger || []), newEntry]
    };

    handleUpdateExpense(updatedExpense);
  };

  const handleDeleteLedgerEntry = (entryId: string) => {
    if (!activeExpenseId) return;
    const expense = expenses.find(e => e.id === activeExpenseId);
    if (!expense) return;

    const entry = expense.ledger.find(en => en.id === entryId);
    if (!entry) return;

    const updatedExpense: Expense = {
      ...expense,
      paidAmount: entry.entryType === 'payment' ? expense.paidAmount - entry.amount : expense.paidAmount,
      amount: entry.entryType === 'accrual' ? expense.amount - entry.amount : expense.amount,
      ledger: expense.ledger.filter(en => en.id !== entryId)
    };

    handleUpdateExpense(updatedExpense);
  };

  const handleExportData = () => {
    const backup: BackupData = {
      expenses,
      todos,
      purchasing,
      settings,
      version: APP_VERSION,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SaveSmart_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    setSettings(prev => ({ ...prev, lastBackupDate: new Date().toISOString() }));
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data: BackupData = JSON.parse(e.target?.result as string);
        if (data.expenses) {
          setExpenses(data.expenses);
          saveExpenses(data.expenses);
        }
        if (data.todos) setTodos(data.todos);
        if (data.purchasing) setPurchasing(data.purchasing);
        if (data.settings) setSettings(data.settings);
        alert("Data restored successfully!");
        setView('dashboard');
      } catch (err) {
        alert("Invalid backup file format.");
      }
    };
    reader.readAsText(file);
  };

  const activeExpense = expenses.find(e => e.id === activeExpenseId);

  return (
    <Layout activeView={view === 'ledger' ? 'expenses' : view} onViewChange={setView}>
      {view === 'dashboard' && (
        <Dashboard 
          expenses={expenses} 
          currency={settings.currency}
          onViewChange={setView} 
          notificationsEnabled={settings.notificationsEnabled}
          lastBackupDate={settings.lastBackupDate}
          backupFrequency={settings.backupFrequency}
          lastGoogleDriveSync={settings.lastGoogleDriveSync}
          isCloudConnected={!!accessToken}
        />
      )}
      
      {view === 'expenses' && (
        <ExpenseList 
          expenses={expenses} 
          currency={settings.currency}
          onDelete={handleDeleteExpense}
          onUpdate={handleUpdateExpense}
          onOpenLedger={handleOpenLedger}
        />
      )}

      {view === 'planning' && (
        <Planning 
          todos={todos}
          purchasing={purchasing}
          currency={settings.currency}
          onUpdateTodos={setTodos}
          onUpdatePurchasing={setPurchasing}
        />
      )}

      {view === 'insights' && (
        <AIInsights expenses={expenses} />
      )}

      {view === 'add' && (
        <ExpenseForm 
          onSave={handleSaveExpense}
          onCancel={() => setView('dashboard')}
          defaultReminderDays={settings.defaultReminderDays}
        />
      )}

      {view === 'settings' && (
        <Settings 
          settings={settings}
          onSettingsChange={setSettings}
          onExport={handleExportData}
          onImport={handleImportData}
          onConnectDrive={handleConnectDrive}
          onSyncDrive={handleCloudSync}
          isSyncing={isSyncing}
          isCloudConnected={!!accessToken}
          appVersion={APP_VERSION}
        />
      )}

      {view === 'ledger' && activeExpense && (
        <LedgerView 
          expense={activeExpense}
          currency={settings.currency}
          onClose={() => setView('expenses')}
          onAddEntry={handleAddLedgerEntry}
          onDeleteEntry={handleDeleteLedgerEntry}
          initialAddMode={ledgerInitialAdd}
        />
      )}
    </Layout>
  );
};

export default App;
