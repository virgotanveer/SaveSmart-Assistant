
import React, { useState } from 'react';
import { PlanningTodo, PurchasingItem, CurrencyCode } from '../types';
import { Plus, Trash2, CheckCircle2, Circle, ListTodo, ShoppingBag, TrendingUp, DollarSign } from 'lucide-react';
import { formatCurrency } from '../utils';

interface PlanningProps {
  todos: PlanningTodo[];
  purchasing: PurchasingItem[];
  currency: CurrencyCode;
  onUpdateTodos: (todos: PlanningTodo[]) => void;
  onUpdatePurchasing: (items: PurchasingItem[]) => void;
}

export const Planning: React.FC<PlanningProps> = ({ todos, purchasing, currency, onUpdateTodos, onUpdatePurchasing }) => {
  const [activeTab, setActiveTab] = useState<'todos' | 'purchasing'>('todos');
  const [newItemText, setNewItemText] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newTodo: PlanningTodo = {
      id: Math.random().toString(36).substr(2, 9),
      task: newItemText,
      completed: false,
      priority: 'medium'
    };
    onUpdateTodos([...todos, newTodo]);
    setNewItemText('');
  };

  const handleAddPurchasingItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newItem: PurchasingItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: newItemText,
      estimatedPrice: Number(newItemPrice) || 0,
      bought: false
    };
    onUpdatePurchasing([...purchasing, newItem]);
    setNewItemText('');
    setNewItemPrice('');
  };

  const toggleTodo = (id: string) => {
    onUpdateTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const togglePurchasing = (id: string) => {
    onUpdatePurchasing(purchasing.map(p => p.id === id ? { ...p, bought: !p.bought } : p));
  };

  const deleteTodo = (id: string) => {
    onUpdateTodos(todos.filter(t => t.id !== id));
  };

  const deletePurchasing = (id: string) => {
    onUpdatePurchasing(purchasing.filter(p => p.id !== id));
  };

  const totalToSpend = purchasing.filter(p => !p.bought).reduce((acc, curr) => acc + curr.estimatedPrice, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Tab Switcher */}
      <div className="bg-slate-900 p-1 rounded-2xl border border-slate-800 flex">
        <button 
          onClick={() => setActiveTab('todos')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'todos' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}
        >
          <ListTodo size={18} />
          PLANNING TODOS
        </button>
        <button 
          onClick={() => setActiveTab('purchasing')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'purchasing' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}
        >
          <ShoppingBag size={18} />
          PURCHASING LIST
        </button>
      </div>

      {activeTab === 'todos' ? (
        <div className="space-y-4">
          <form onSubmit={handleAddTodo} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex gap-2">
            <input 
              type="text" 
              placeholder="Add a new task..."
              className="flex-1 bg-slate-800 border-none rounded-xl px-4 py-2 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
            />
            <button type="submit" className="bg-emerald-600 p-2 rounded-xl text-white">
              <Plus size={20} />
            </button>
          </form>

          <div className="space-y-2">
            {todos.length > 0 ? todos.slice().reverse().map(todo => (
              <div key={todo.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleTodo(todo.id)} className="text-emerald-500">
                    {todo.completed ? <CheckCircle2 size={22} /> : <Circle size={22} className="text-slate-700" />}
                  </button>
                  <span className={`text-sm ${todo.completed ? 'text-slate-600 line-through' : 'text-slate-200'}`}>
                    {todo.task}
                  </span>
                </div>
                <button onClick={() => deleteTodo(todo.id)} className="p-2 text-slate-700 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 size={18} />
                </button>
              </div>
            )) : (
              <div className="text-center py-12 text-slate-600">
                <p className="text-sm">No tasks planned yet.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-emerald-900/20 border border-emerald-500/20 p-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <TrendingUp size={20} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Estimated Budget Needed</p>
                <p className="text-lg font-bold text-emerald-400">{formatCurrency(totalToSpend, currency)}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddPurchasingItem} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Item name..."
                className="flex-1 bg-slate-800 border-none rounded-xl px-4 py-2 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
              />
              <div className="relative w-32">
                <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="number" 
                  placeholder="Price"
                  className="w-full bg-slate-800 border-none rounded-xl pl-8 pr-4 py-2 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-emerald-600 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2">
              <Plus size={18} /> ADD TO LIST
            </button>
          </form>

          <div className="space-y-2">
            {purchasing.length > 0 ? purchasing.slice().reverse().map(item => (
              <div key={item.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <button onClick={() => togglePurchasing(item.id)} className="text-emerald-500">
                    {item.bought ? <CheckCircle2 size={22} /> : <Circle size={22} className="text-slate-700" />}
                  </button>
                  <div>
                    <p className={`text-sm font-bold ${item.bought ? 'text-slate-600 line-through' : 'text-slate-200'}`}>
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">{formatCurrency(item.estimatedPrice, currency)}</p>
                  </div>
                </div>
                <button onClick={() => deletePurchasing(item.id)} className="p-2 text-slate-700 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 size={18} />
                </button>
              </div>
            )) : (
              <div className="text-center py-12 text-slate-600">
                <p className="text-sm">Purchasing list is empty.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
