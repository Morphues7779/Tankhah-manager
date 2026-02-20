
import React, { useState } from 'react';
import { User } from '../types';
import { Lock, User as UserIcon } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

interface AccountProps {
  currentUser: User;
  onUpdateUser: (id: string, updates: Partial<User>) => void;
}

const Account: React.FC<AccountProps> = ({ currentUser, onUpdateUser }) => {
  const [username, setUsername] = useState(currentUser.username);
  const [password, setPassword] = useState(currentUser.password);
  const [fullName, setFullName] = useState(currentUser.fullName);
  
  // No local message state needed anymore
  const { showToast } = useNotification();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(currentUser.id, { username, password, fullName });
    // Success message is handled in App.tsx via onUpdateUser wrapper, 
    // but we can add specific feedback here if needed or rely on App.tsx
  };

  return (
    <div className="max-w-md mx-auto glass-panel p-8 rounded-2xl mt-10 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/20 rounded-full blur-[60px] pointer-events-none"></div>

      <div className="flex justify-center mb-6 relative z-10">
        <div className="w-24 h-24 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-full flex items-center justify-center border border-white/10 shadow-lg shadow-emerald-900/20">
           <UserIcon className="w-10 h-10 text-emerald-400" />
        </div>
      </div>
      <h2 className="text-xl font-bold text-center text-white mb-8 relative z-10">مدیریت حساب کاربری</h2>
      
      <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">نام و نام خانوادگی</label>
          <input 
            type="text" 
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full p-3 glass-input rounded-xl outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">نام کاربری</label>
          <input 
            type="text" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-3 glass-input rounded-xl outline-none dir-ltr"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">رمز عبور جدید</label>
          <div className="relative">
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 pl-10 glass-input rounded-xl outline-none"
            />
            <Lock className="w-5 h-5 absolute left-3 top-3.5 text-slate-400" />
          </div>
        </div>
        <button 
          type="submit" 
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white force-text-white py-3.5 rounded-xl transition font-bold mt-2 shadow-lg shadow-emerald-900/30 border border-white/10"
        >
          ذخیره تغییرات
        </button>
      </form>
    </div>
  );
};

export default Account;
