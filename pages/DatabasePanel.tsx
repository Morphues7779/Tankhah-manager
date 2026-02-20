
import React from 'react';
import { AppState } from '../types';
import { Download, Upload, AlertTriangle, FileJson } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

interface DatabasePanelProps {
  appState: AppState;
  onRestore: (state: AppState) => void;
}

const DatabasePanel: React.FC<DatabasePanelProps> = ({ appState, onRestore }) => {
  const { showToast, showConfirm } = useNotification();
  
  const handleBackup = async () => {
    const dataStr = JSON.stringify(appState, null, 2);
    
    if (window.electronAPI) {
      // Use Electron native save dialog
      const success = await window.electronAPI.backupData(dataStr, appState.settings.backupPath);
      if (success) {
        showToast('پشتیبان‌گیری با موفقیت انجام شد', 'success');
      }
    } else {
      // Fallback for web
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `PettyCash_Backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('فایل پشتیبان دانلود شد', 'success');
    }
  };

  const handleRestore = async () => {
    const confirmed = await showConfirm({
      title: 'بازگردانی دیتابیس',
      message: 'آیا مطمئن هستید؟ با بازگردانی دیتابیس، تمام اطلاعات فعلی سیستم حذف و با نسخه پشتیبان جایگزین خواهد شد.',
      confirmText: 'بله، جایگزین شود',
      isDanger: true
    });

    if (confirmed) {
      if (window.electronAPI) {
        // Use Electron native open dialog
        const jsonStr = await window.electronAPI.restoreData();
        if (jsonStr) {
          try {
            const json = JSON.parse(jsonStr);
            if (json.transactions && json.users) {
              onRestore(json);
              // Note: Success message is handled in App.tsx callback
            } else {
              showToast('فایل انتخاب شده نامعتبر است', 'error');
            }
          } catch (e) {
            showToast('خطا در خواندن فایل', 'error');
          }
        }
      } else {
        showToast('این قابلیت در نسخه وب محدود است', 'warning');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10 items-stretch">
      
      {/* Backup Card */}
      <div className="glass-panel p-10 rounded-2xl flex flex-col items-center text-center hover:bg-white/5 transition duration-300 h-full justify-between relative overflow-hidden">
        {/* Blob */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/20 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col items-center w-full relative z-10">
            <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-blue-900/20 border border-blue-500/10">
              <Download className="w-8 h-8 text-blue-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-3">پشتیبان‌گیری (Backup)</h2>
            <p className="text-slate-400 mb-8 text-sm leading-relaxed max-w-xs mx-auto">
              ذخیره فایل دیتابیس در مسیر انتخابی سیستم شما برای نگهداری امن اطلاعات.
            </p>
        </div>
        
        <button 
          onClick={handleBackup}
          className="bg-blue-600/80 hover:bg-blue-600 text-white force-text-white px-8 py-3.5 rounded-xl transition font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30 border border-white/10 w-full max-w-xs relative z-10"
        >
          <FileJson className="w-5 h-5" />
          تهیه نسخه پشتیبان
        </button>
      </div>

      {/* Restore Card */}
      <div className="glass-panel p-10 rounded-2xl flex flex-col items-center text-center hover:bg-white/5 transition duration-300 h-full justify-between relative overflow-hidden">
        {/* Blob */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/20 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col items-center w-full relative z-10">
            <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-amber-900/20 border border-amber-500/10">
              <Upload className="w-8 h-8 text-amber-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-3">بازگردانی (Restore)</h2>
            <p className="text-slate-400 mb-2 text-sm leading-relaxed max-w-xs mx-auto">
              انتخاب فایل پشتیبان از سیستم برای بازگردانی اطلاعات.
            </p>
            <span className="text-red-400 font-bold text-xs flex items-center justify-center gap-1 mb-6 p-1.5 bg-red-500/10 rounded-lg border border-red-500/20">
                <AlertTriangle className="w-3 h-3" />
                هشدار: اطلاعات فعلی حذف خواهند شد!
            </span>
        </div>
        
        <button 
           onClick={handleRestore}
           className="bg-slate-700/80 hover:bg-slate-600 text-white force-text-white px-8 py-3.5 rounded-xl transition font-bold flex items-center justify-center gap-2 shadow-lg border border-white/10 w-full max-w-xs relative z-10"
        >
          <Upload className="w-5 h-5" />
          انتخاب فایل و بازگردانی
        </button>
      </div>
    </div>
  );
};

export default DatabasePanel;
