
import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { LogIn, Lock, User as UserIcon, CheckCircle, Sun, Moon, Power } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
  notification?: string;
  theme?: 'dark' | 'light';
  toggleTheme?: () => void;
}

const Login: React.FC<LoginProps> = ({ users, onLogin, notification, theme: propTheme, toggleTheme }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  // Access context for theme toggling as fallback
  const { setTheme: setContextTheme, theme: contextTheme } = useNotification();
  
  // Determine active theme (prefer prop if available)
  const activeTheme = propTheme || contextTheme;
  const isLight = activeTheme === 'light';

  // Handle theme toggle
  const handleToggleTheme = () => {
    if (toggleTheme) {
      toggleTheme();
    } else {
      setContextTheme(isLight ? 'dark' : 'light');
    }
  };

  // Ref for the username input
  const usernameRef = useRef<HTMLInputElement>(null);

  // Focus the input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
        usernameRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      onLogin(user);
    } else {
      setError('نام کاربری یا رمز عبور اشتباه است.');
    }
  };

  const handleExit = () => {
    if (window.electronAPI) {
      window.electronAPI.closeApp();
    } else {
      // Fallback for web version
      window.close();
      // If window.close() is blocked by browser, show message
      setError('در نسخه وب باید تب مرورگر را ببندید.');
    }
  };

  return (
    <div className={`relative min-h-screen flex items-center justify-center p-4 overflow-hidden transition-colors duration-500 ${
      isLight 
        ? 'light-mode bg-slate-50' 
        : 'bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-purple-900 to-slate-900'
    }`}>
      
      {/* Theme Toggle Button */}
      <button
        onClick={handleToggleTheme}
        className={`absolute top-6 left-6 z-[60] p-3 rounded-full backdrop-blur-md border transition-all shadow-lg group ${
           isLight 
             ? 'bg-white/60 border-white/50 text-slate-700 hover:bg-white' 
             : 'bg-white/20 border-white/20 text-white hover:bg-white/30'
        }`}
        title={isLight ? 'حالت روز' : 'حالت شب'}
      >
        {activeTheme === 'dark' ? (
          <Sun className="w-6 h-6 text-amber-400 group-hover:rotate-90 transition-transform duration-500" />
        ) : (
          <Moon className="w-6 h-6 text-indigo-600 group-hover:-rotate-12 transition-transform duration-500" />
        )}
      </button>

      {/* Background Blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className={`absolute top-1/4 left-1/4 w-72 h-72 rounded-full blur-[100px] animate-pulse ${isLight ? 'bg-purple-500/30' : 'bg-purple-600/30'}`}></div>
        <div className={`absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[100px] animate-pulse delay-700 ${isLight ? 'bg-blue-500/30' : 'bg-blue-600/30'}`}></div>
      </div>

      <div className={`glass-panel w-full max-w-sm p-8 rounded-2xl relative z-50 shadow-2xl ${isLight ? 'shadow-slate-300' : ''}`}>
        <div className="flex justify-center mb-6">
          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] border ${isLight ? 'bg-emerald-100/50 border-emerald-200' : 'bg-emerald-500/20 border-emerald-500/30'}`}>
             <LogIn className={`w-10 h-10 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
          </div>
        </div>
        <h1 className={`text-2xl font-black text-center mb-2 ${isLight ? 'text-slate-800' : 'text-white'}`}>خوش آمدید</h1>
        <p className={`text-center text-sm mb-8 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>جهت ورود به پنل مدیریت تنخواه لطفا اطلاعات خود را وارد کنید</p>

        {/* Success Notification */}
        {notification && (
          <div className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-200 p-3 rounded-xl mb-6 text-sm text-center backdrop-blur-sm flex items-center justify-center gap-2 animate-fade-in">
            <CheckCircle className="w-4 h-4" />
            {notification}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className={`border p-3 rounded-xl mb-6 text-sm text-center backdrop-blur-sm ${isLight ? 'bg-red-50/80 border-red-200 text-red-600' : 'bg-red-500/20 border-red-500/30 text-red-200'}`}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5 relative z-50">
          <div className="relative group z-50">
            <UserIcon className="absolute right-3 top-3.5 w-5 h-5 text-slate-500 dark:text-slate-400 group-focus-within:text-emerald-500 transition pointer-events-none z-[60]" />
            <input 
              ref={usernameRef}
              type="text" 
              required
              placeholder="نام کاربری"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-3 pr-10 glass-input rounded-xl outline-none transition relative z-50"
              dir="ltr"
            />
          </div>
          <div className="relative group z-50">
            <Lock className="absolute right-3 top-3.5 w-5 h-5 text-slate-500 dark:text-slate-400 group-focus-within:text-emerald-500 transition pointer-events-none z-[60]" />
            <input 
              type="password" 
              required
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 pr-10 glass-input rounded-xl outline-none transition relative z-50"
              dir="ltr"
            />
          </div>
          
          <div className="space-y-3 pt-2">
            <button 
              type="submit" 
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white force-text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-900/20 dark:shadow-emerald-900/40 border border-white/10 active:scale-95 transform relative z-50 cursor-pointer"
            >
              ورود به سیستم
            </button>
            
            <button 
              type="button"
              onClick={handleExit}
              className={`w-full py-3.5 rounded-xl transition border font-medium flex items-center justify-center gap-2 active:scale-95 transform cursor-pointer ${
                isLight 
                  ? 'border-red-200 text-red-600 hover:bg-red-50' 
                  : 'border-red-500/20 text-red-400 hover:bg-red-500/10'
              }`}
            >
              <Power className="w-5 h-5" />
              خروج از برنامه
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
