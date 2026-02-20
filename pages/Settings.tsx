
import React, { useState } from 'react';
import { AppSettings } from '../types';
import { Save, Trash2, Plus, FolderOpen } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

interface SettingsProps {
  settings: AppSettings;
  updateSettings: (newSettings: AppSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, updateSettings }) => {
  const [newItem, setNewItem] = useState('');
  const [backupPath, setBackupPath] = useState(settings.backupPath);
  const { showToast } = useNotification();

  const handleAddItem = () => {
    if (newItem && !settings.itemCategories.includes(newItem)) {
      updateSettings({
        ...settings,
        itemCategories: [...settings.itemCategories, newItem]
      });
      setNewItem('');
      showToast('دسته‌بندی جدید اضافه شد', 'success');
    }
  };

  const handleDeleteItem = (item: string) => {
    updateSettings({
      ...settings,
      itemCategories: settings.itemCategories.filter(i => i !== item)
    });
    showToast('دسته‌بندی حذف شد', 'info');
  };

  const handleSavePath = () => {
    updateSettings({
      ...settings,
      backupPath: backupPath
    });
    // نمایش پیام موفقیت به مدت ۱۰ ثانیه (۱۰۰۰۰ میلی‌ثانیه)
    showToast('تنظیمات با موفقیت ذخیره شد و مسیر پشتیبان‌گیری به‌روزرسانی گردید.', 'success', 10000);
  };

  const handleFolderSelect = async () => {
    if (window.electronAPI) {
      const path = await window.electronAPI.selectFolder();
      if (path) {
        setBackupPath(path);
      }
    } else {
      showToast("این ویژگی فقط در نسخه دسکتاپ فعال است", 'warning');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      
      {/* Category Management */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        {/* Blob */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <h2 className="text-lg font-bold text-white mb-4 pb-2 border-b border-white/10 relative z-10">مدیریت نام کالا / خدمات</h2>
        
        <div className="flex gap-3 mb-6 relative z-10">
          <input 
            type="text" 
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="نام کالا یا خدمت جدید..."
            className="flex-1 p-3 glass-input rounded-xl outline-none"
          />
          <button 
            onClick={handleAddItem}
            className="bg-emerald-600/80 hover:bg-emerald-600 text-white force-text-white px-6 py-2 rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-900/20"
          >
            <Plus className="w-5 h-5" />
            افزودن
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 relative z-10">
          {settings.itemCategories.map(item => (
            <div key={item} className="flex justify-between items-center bg-white/5 p-3 px-4 rounded-xl border border-white/5 group hover:bg-white/10 transition">
              <span className="text-slate-300">{item}</span>
              <button 
                onClick={() => handleDeleteItem(item)}
                className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Backup Path Selection */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        {/* Blob */}
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500/20 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <h2 className="text-lg font-bold text-white mb-4 pb-2 border-b border-white/10 relative z-10">تنظیمات پشتیبان‌گیری</h2>
        <div className="flex flex-col md:flex-row gap-4 items-end relative z-10">
           <div className="flex-1 w-full">
             <label className="block text-sm text-slate-400 mb-2">مسیر ذخیره‌سازی پیش‌فرض</label>
             <div className="relative flex gap-2">
               <input 
                 type="text" 
                 value={backupPath}
                 readOnly
                 className="w-full p-3 glass-input rounded-xl outline-none dir-ltr text-left font-mono text-sm bg-black/40 cursor-not-allowed text-slate-400"
               />
               <button 
                 onClick={handleFolderSelect}
                 className="bg-white/10 hover:bg-white/20 p-3 rounded-xl transition text-slate-300 border border-white/10"
                 title="انتخاب پوشه"
               >
                 <FolderOpen className="w-5 h-5" />
               </button>
             </div>
           </div>
           <button 
            onClick={handleSavePath}
            className="bg-blue-600/80 hover:bg-blue-600 text-white force-text-white px-8 py-3 rounded-xl transition flex items-center gap-2 shadow-lg shadow-blue-900/20 h-[50px]"
           >
             <Save className="w-5 h-5" />
             ذخیره تنظیمات
           </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
