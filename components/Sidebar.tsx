
import React from 'react';
import { 
  LayoutDashboard, 
  Search, 
  PieChart, 
  Settings, 
  UserCircle, 
  Users, 
  Database, 
  LogOut,
  CalendarDays,
  Sun,
  Moon,
  Wallet
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  onLogout: () => void;
  isOpen: boolean;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole, onLogout, isOpen, theme, toggleTheme }) => {
  const menuItems = [
    { id: 'overview', label: 'نمای کلی', icon: LayoutDashboard },
    { id: 'reports', label: 'جستجو و گزارش', icon: Search },
    { id: 'analysis', label: 'تحلیل و نمودار', icon: PieChart },
    { id: 'settings', label: 'تنظیمات', icon: Settings },
    { id: 'account', label: 'مدیریت حساب', icon: UserCircle },
    ...(userRole === UserRole.ADMIN ? [{ id: 'admin', label: 'مدیریت مدیران', icon: Users }] : []),
    { id: 'database', label: 'دیتابیس', icon: Database },
  ];

  const todayDate = new Date().toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' });
  const isLight = theme === 'light';

  return (
    <div className={`fixed inset-y-0 right-0 z-50 w-64 glass-panel border-l-0 border-r border-white/10 text-white transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} md:relative md:translate-x-0`}>
      <div className={`flex flex-col h-full ${isLight ? '' : 'bg-black/10'}`}>
        
        {/* Header with Icon Replacement */}
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <div className="w-12 h-12 flex-shrink-0 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-1.5 flex items-center justify-center shadow-lg shadow-emerald-500/20">
             {/* Added force-text-white to keep icon white in light mode */}
             <Wallet className="w-7 h-7 text-white force-text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
              مدیریت تنخواه
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5">نسخه ۱.۰</p>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-2 px-3">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center w-full p-3 rounded-xl transition-all duration-200 ${
                    activeTab === item.id 
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white force-text-white shadow-lg shadow-emerald-500/30' 
                      : isLight 
                        ? 'text-slate-600 hover:bg-slate-100 hover:text-emerald-700' 
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ml-3 ${
                    activeTab === item.id 
                      ? 'text-white force-text-white' 
                      : isLight 
                        ? 'text-slate-500 group-hover:text-emerald-600' 
                        : 'text-slate-400'
                  }`} />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {/* Theme Toggle & Date */}
          <div className="flex gap-2">
            <div className={`flex-1 px-3 py-2 rounded-xl border flex items-center justify-center gap-2 shadow-sm ${
              isLight 
                ? 'bg-slate-50 border-slate-200 text-emerald-700' 
                : 'bg-white/5 border-white/5 text-emerald-100'
            }`}>
               <CalendarDays className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
               <span className="text-xs font-medium pt-1">{todayDate}</span>
            </div>
            
            <button 
              onClick={toggleTheme}
              className={`px-3 py-2 rounded-xl border transition shadow-sm ${
                isLight 
                  ? 'bg-white border-slate-200 text-slate-500 hover:text-amber-500 hover:bg-amber-50' 
                  : 'bg-white/5 border-white/5 text-slate-300 hover:text-yellow-400 hover:bg-white/10'
              }`}
              title={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          <button 
            onClick={onLogout}
            className={`flex items-center justify-center w-full p-3 rounded-xl transition-all border shadow-sm ${
              isLight 
                ? 'bg-slate-50 border-slate-200 text-red-600 hover:bg-red-50 hover:border-red-200' 
                : 'bg-white/5 border-white/5 text-red-400 hover:bg-white/10 hover:text-red-300'
            }`}
          >
            <LogOut className="w-5 h-5 ml-3" />
            <span className="text-sm font-medium">خروج از حساب</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
