
import React, { useState, useEffect } from 'react';
import { CurrencyCode, UserSettings } from '../types';
import { Globe, ShieldCheck, Database, Download, Upload, Trash2, ShieldAlert, Cloud, RefreshCw, Check, Smartphone, Info } from 'lucide-react';

interface SettingsProps {
  settings: UserSettings;
  onSettingsChange: (settings: UserSettings) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onConnectDrive: () => void;
  onSyncDrive: () => void;
  isSyncing: boolean;
  isCloudConnected: boolean;
  appVersion: string;
}

export const Settings: React.FC<SettingsProps> = ({ 
  settings, 
  onSettingsChange, 
  onExport, 
  onImport, 
  onConnectDrive, 
  onSyncDrive,
  isSyncing,
  isCloudConnected,
  appVersion
}) => {
  const currencies: { code: CurrencyCode; name: string; symbol: string }[] = [
    { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs.' },
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' }
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImport(file);
  };

  const clearAllData = () => {
    if (window.confirm("CRITICAL: This will permanently delete ALL your financial data. Are you absolutely sure?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-24">
      {/* App Installation Guide */}
      <div className="bg-emerald-600 rounded-3xl p-6 android-shadow text-white">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-white/10 rounded-xl">
            <Smartphone size={20} />
          </div>
          <h2 className="text-lg font-bold">Install as Android App</h2>
        </div>
        <p className="text-xs text-emerald-100 mb-4 leading-relaxed">
          For the best experience, add SaveSmart to your home screen. It will work offline and appear in your app drawer.
        </p>
        <div className="bg-emerald-700/50 rounded-2xl p-4 flex items-start gap-3">
          <Info size={16} className="mt-0.5 text-emerald-300" />
          <p className="text-[10px] font-medium text-emerald-500 bg-white px-3 py-2 rounded-xl">
            Tap the browser menu <span className="font-bold">⋮</span> and select <span className="font-bold underline">"Install App"</span> or <span className="font-bold underline">"Add to Home Screen"</span>.
          </p>
        </div>
      </div>

      {/* Cloud Sync Section */}
      <div className="bg-slate-900 rounded-3xl p-6 android-shadow border border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isCloudConnected ? 'bg-blue-500/10' : 'bg-slate-800'}`}>
              <Cloud className={isCloudConnected ? 'text-blue-400' : 'text-slate-500'} size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Cloud Sync</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Google Drive Integration</p>
            </div>
          </div>
          {isCloudConnected && (
            <div className="flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
               <Check size={10} className="text-emerald-400" />
               <span className="text-[8px] font-black text-emerald-400 uppercase">Connected</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {!isCloudConnected ? (
            <button 
              onClick={onConnectDrive}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl font-black text-sm tracking-widest shadow-lg shadow-blue-900/20 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Cloud size={18} /> CONNECT GOOGLE DRIVE
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-2xl border border-slate-700">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Auto-Sync on Changes</p>
                  <p className="text-[10px] text-slate-600">Syncs automatically as you edit</p>
                </div>
                <button 
                  onClick={() => onSettingsChange({ ...settings, autoSyncToCloud: !settings.autoSyncToCloud })}
                  className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.autoSyncToCloud ? 'bg-blue-600' : 'bg-slate-700'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.autoSyncToCloud ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <button 
                onClick={onSyncDrive}
                disabled={isSyncing}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 py-4 rounded-2xl font-black text-sm tracking-widest active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {isSyncing ? <RefreshCw className="animate-spin" size={18} /> : <RefreshCw size={18} />}
                {isSyncing ? 'SYNCING...' : 'SYNC TO CLOUD NOW'}
              </button>
              
              {settings.lastGoogleDriveSync && (
                <p className="text-[10px] text-center text-slate-600 font-bold uppercase">
                  Last cloud sync: {new Date(settings.lastGoogleDriveSync).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Local Data & Backup Section */}
      <div className="bg-slate-900 rounded-3xl p-6 android-shadow border border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-500/10 rounded-xl">
            <Database className="text-emerald-400" size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-100">Local Data</h2>
        </div>

        <div className="space-y-5">
           <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Backup Reminder</label>
            <div className="flex gap-2">
              {(['none', 'daily', 'weekly'] as const).map(freq => (
                <button
                  key={freq}
                  onClick={() => onSettingsChange({ ...settings, backupFrequency: freq })}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black border transition-all uppercase ${
                    settings.backupFrequency === freq 
                    ? 'bg-emerald-600 border-emerald-500 text-white' 
                    : 'bg-slate-800 border-slate-700 text-slate-500'
                  }`}
                >
                  {freq}
                </button>
              ))}
            </div>
           </div>

           <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={onExport}
                className="flex flex-col items-center gap-2 p-4 bg-slate-800/50 rounded-2xl border border-slate-700 hover:bg-slate-800 transition-all group"
              >
                <div className="p-2 bg-emerald-500/10 rounded-full group-active:scale-90 transition-transform">
                  <Download className="text-emerald-400" size={20} />
                </div>
                <span className="text-[10px] font-black text-slate-300 uppercase">Local Export</span>
              </button>
              
              <label className="flex flex-col items-center gap-2 p-4 bg-slate-800/50 rounded-2xl border border-slate-700 hover:bg-slate-800 transition-all cursor-pointer group">
                <div className="p-2 bg-rose-500/10 rounded-full group-active:scale-90 transition-transform">
                  <Upload className="text-rose-400" size={20} />
                </div>
                <span className="text-[10px] font-black text-slate-300 uppercase">Local Restore</span>
                <input type="file" accept=".json" className="hidden" onChange={handleFileChange} />
              </label>
           </div>
        </div>
      </div>

      {/* Regional Section */}
      <div className="bg-slate-900 rounded-3xl p-6 android-shadow border border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-500/10 rounded-xl">
            <Globe className="text-emerald-400" size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-100">Regional</h2>
        </div>

        <div className="space-y-2">
          {currencies.map(curr => (
            <button
              key={curr.code}
              onClick={() => onSettingsChange({ ...settings, currency: curr.code })}
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                settings.currency === curr.code 
                ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                : 'bg-slate-800/50 border-slate-800 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-lg font-bold w-6">{curr.symbol}</span>
                <p className="font-bold text-xs">{curr.name}</p>
              </div>
              {settings.currency === curr.code && <ShieldCheck size={14} />}
            </button>
          ))}
        </div>
      </div>

      {/* Dangerous Zone */}
      <div className="pt-4">
        <button 
          onClick={clearAllData}
          className="w-full p-4 rounded-2xl border border-rose-500/20 bg-rose-500/5 text-rose-500 flex items-center justify-center gap-2 group transition-all active:scale-95"
        >
          <Trash2 size={18} className="group-hover:rotate-12 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest">Nuke All Data</span>
        </button>
      </div>

      <div className="text-center pb-8">
        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">SaveSmart v{appVersion} • Cloud Connected</p>
      </div>
    </div>
  );
};
