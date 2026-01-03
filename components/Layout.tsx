
import React from 'react';
import { View } from '../types';
import { LayoutDashboard, Receipt, Lightbulb, Plus, Settings, ClipboardList } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeView: View;
  onViewChange: (view: View) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-950 text-slate-100 relative overflow-hidden">
      {/* Header */}
      <header className="bg-emerald-700 text-white p-4 pt-8 pb-6 rounded-b-3xl android-shadow z-10">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-2xl font-bold tracking-tight">SaveSmart</h1>
          <button 
            onClick={() => onViewChange('settings')}
            className={`p-2 rounded-full transition-colors ${activeView === 'settings' ? 'bg-emerald-600' : 'hover:bg-emerald-600/50'}`}
          >
            <Settings size={24} />
          </button>
        </div>
        <p className="text-emerald-100 text-sm opacity-90">Manage liabilities, grow savings.</p>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {children}
      </main>

      {/* Floating Action Button */}
      <button 
        onClick={() => onViewChange('add')}
        className="fixed bottom-24 right-6 bg-emerald-600 text-white p-4 rounded-2xl android-shadow active:scale-95 transition-transform z-20 hover:bg-emerald-500"
      >
        <Plus size={28} />
      </button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-900 border-t border-slate-800 px-6 py-3 flex justify-between items-center z-10">
        <NavButton 
          active={activeView === 'dashboard'} 
          icon={<LayoutDashboard size={24} />} 
          label="Home" 
          onClick={() => onViewChange('dashboard')} 
        />
        <NavButton 
          active={activeView === 'expenses'} 
          icon={<Receipt size={24} />} 
          label="Expenses" 
          onClick={() => onViewChange('expenses')} 
        />
        <NavButton 
          active={activeView === 'planning'} 
          icon={<ClipboardList size={24} />} 
          label="Planning" 
          onClick={() => onViewChange('planning')} 
        />
        <NavButton 
          active={activeView === 'insights'} 
          icon={<Lightbulb size={24} />} 
          label="AI Advice" 
          onClick={() => onViewChange('insights')} 
        />
      </nav>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ active, icon, label, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}
  >
    {icon}
    <span className="text-[10px] uppercase tracking-wider">{label}</span>
  </button>
);
