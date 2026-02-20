
import React, { useState, useEffect, useRef } from 'react';
import { 
  Transaction, 
  User, 
  AppSettings, 
  AppState, 
  UserRole,
} from './types';
import { INITIAL_ADMIN, INITIAL_SETTINGS } from './constants';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Overview from './pages/Overview';
import Reports from './pages/Reports';
import Analysis from './pages/Analysis';
import Settings from './pages/Settings';
import Account from './pages/Account';
import AdminPanel from './pages/AdminPanel';
import DatabasePanel from './pages/DatabasePanel';
import { Menu, Loader2 } from 'lucide-react';
import jalaali from 'jalaali-js';
import { useNotification } from './context/NotificationContext';

const App: React.FC = () => {
  // --- Focus Fix for Electron/Web ---
  useEffect(() => {
    const handleInteraction = () => {
      if (!document.hasFocus()) {
        window.focus();
      }
    };

    window.focus();
    window.addEventListener('mousedown', handleInteraction);
    window.addEventListener('click', handleInteraction);
    window.addEventListener('focus', handleInteraction);

    return () => {
      window.removeEventListener('mousedown', handleInteraction);
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('focus', handleInteraction);
    };
  }, []);

  // --- State Management ---
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([INITIAL_ADMIN]);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // UI State
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Hooks
  const { showToast, showConfirm, setTheme } = useNotification();
  const mainContentRef = useRef<HTMLElement>(null);

  // --- EXIT & BACKUP HANDLER ---
  useEffect(() => {
    if (window.electronAPI) {
      // Listener for when 'X' is clicked or closeApp() is called without force
      const removeListener = window.electronAPI.onCloseRequested(async () => {
        // Step 1: Ask for Backup
        const wantBackup = await showConfirm({
          title: 'خروج از برنامه',
          message: 'آیا می‌خواهید قبل از خروج، نسخه پشتیبان تهیه کنید؟',
          confirmText: 'بله، بکاپ بگیر و خارج شو',
          cancelText: 'خیر',
          isDanger: false
        });

        if (wantBackup) {
          // YES: Backup then Exit
          try {
             const currentState: AppState = { transactions, users, settings, currentUser };
             const dataStr = JSON.stringify(currentState);
             
             // Ensure backup path exists logic is handled in Main process, we just send command
             await window.electronAPI.createAutoBackup(dataStr, settings.backupPath);
             
             // Now Force Close
             window.electronAPI.closeApp(true);
          } catch (e) {
             showToast('خطا در تهیه نسخه پشتیبان', 'error');
             // Optionally still ask if they want to exit even if backup failed?
             // For now, let's keep them in app so they see the error.
          }
        } else {
          // NO: Ask if sure to exit without backup
          const sureToExit = await showConfirm({
            title: 'هشدار خروج',
            message: 'آیا مطمئن هستید که می‌خواهید بدون تهیه نسخه پشتیبان خارج شوید؟',
            confirmText: 'بله، خارج شو',
            cancelText: 'لغو',
            isDanger: true
          });

          if (sureToExit) {
             // Force Close
             window.electronAPI.closeApp(true);
          }
          // If No (Cancel), do nothing, app stays open.
        }
      });

      return () => {
        removeListener();
      };
    }
  }, [transactions, users, settings, currentUser, showConfirm, showToast]);

  // --- 1. LOAD DATA ON STARTUP ---
  useEffect(() => {
    const loadData = async () => {
      try {
        if (window.electronAPI) {
          // Read from Main Database (database.json)
          const dataStr = await window.electronAPI.loadData();
          
          if (dataStr) {
            const parsed: AppState = JSON.parse(dataStr);
            setTransactions(parsed.transactions || []);
            setUsers(parsed.users || [INITIAL_ADMIN]);
            
            // Merge loaded settings with initial to ensure 'theme' key exists for old DBs
            const loadedSettings = { ...INITIAL_SETTINGS, ...(parsed.settings || {}) };
            setSettings(loadedSettings);
          }
        } else {
          // Web Fallback
          const storedData = localStorage.getItem('pettyCashData');
          if (storedData) {
            const parsed: AppState = JSON.parse(storedData);
            setTransactions(parsed.transactions || []);
            setUsers(parsed.users || [INITIAL_ADMIN]);
            setSettings({ ...INITIAL_SETTINGS, ...(parsed.settings || {}) });
          }
        }
      } catch (e) {
        console.error("Failed to load data", e);
        showToast('خطا در بارگذاری اطلاعات اولیه', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // --- 2. SAVE TO MAIN DATABASE ON EVERY CHANGE ---
  useEffect(() => {
    if (!isLoading) {
      const state: AppState = { transactions, users, settings, currentUser };
      const dataStr = JSON.stringify(state);

      if (window.electronAPI) {
        window.electronAPI.saveData(dataStr);
      } else {
         localStorage.setItem('pettyCashData', dataStr);
      }
    }
  }, [transactions, users, settings, currentUser, isLoading]);

  // --- FOCUS MANAGEMENT ---
  useEffect(() => {
    if (currentUser && mainContentRef.current) {
      mainContentRef.current.focus();
    }
  }, [activeTab, currentUser]);

  // --- THEME SYNC ---
  useEffect(() => {
    setTheme(settings.theme);
    // Apply class to HTML element for Tailwind dark mode to work globally
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme, setTheme]);

  // --- THEME MANAGEMENT ---
  const toggleTheme = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    setSettings(prev => ({ ...prev, theme: newTheme }));
  };

  // --- Actions ---
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setActiveTab('overview');
    showToast(`خوش آمدید، ${user.fullName}`, 'success');
  };

  const handleLogout = async () => {
    const confirmed = await showConfirm({
      title: 'خروج از حساب',
      message: 'آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟',
      confirmText: 'بله، خروج',
      isDanger: false
    });

    if (confirmed) {
      setSidebarOpen(false);
      // Small delay to ensure confirmation modal closes cleanly before state change triggers re-render
      setTimeout(() => {
        setCurrentUser(null);
      }, 50);
    }
  };

  const addTransaction = (t: Omit<Transaction, 'id' | 'docNumber' | 'createdAt'>) => {
    const today = new Date();
    const j = jalaali.toJalaali(today);
    const dateStr = `${j.jy}${String(j.jm).padStart(2, '0')}${String(j.jd).padStart(2, '0')}`;
    const countToday = transactions.filter(tr => tr.docNumber.startsWith(dateStr)).length + 1;
    const docNumber = `${dateStr}-${countToday}`;

    const newTransaction: Transaction = {
      ...t,
      id: crypto.randomUUID(),
      docNumber,
      createdAt: Date.now()
    };
    setTransactions(prev => [newTransaction, ...prev]);
    showToast('تراکنش با موفقیت ثبت شد', 'success');
  };

  const updateTransaction = (id: string, updatedData: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updatedData } : t));
    showToast('تراکنش با موفقیت ویرایش شد', 'info');
  };

  const deleteTransaction = async (id: string) => {
    const confirmed = await showConfirm({
      title: 'حذف تراکنش',
      message: 'آیا از حذف این آیتم اطمینان دارید؟ این عملیات قابل بازگشت نیست.',
      confirmText: 'حذف',
      isDanger: true
    });

    if (confirmed) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      showToast('تراکنش حذف شد', 'error');
    }
  };

  const addUser = (newUser: Omit<User, 'id'>) => {
    const user: User = { ...newUser, id: crypto.randomUUID() };
    setUsers(prev => [...prev, user]);
    showToast('کاربر جدید با موفقیت اضافه شد', 'success');
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    if (currentUser?.id === id) {
      setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    }
    showToast('اطلاعات کاربر بروزرسانی شد', 'success');
  };

  const deleteUser = async (id: string) => {
    if (id === INITIAL_ADMIN.id) {
       showToast('امکان حذف مدیر اصلی سیستم وجود ندارد.', 'warning');
       return;
    }
    if (currentUser?.id === id) {
       showToast('شما نمی‌توانید حساب کاربری خودتان را حذف کنید.', 'warning');
       return;
    }
    
    const confirmed = await showConfirm({
      title: 'حذف کاربر',
      message: 'آیا از حذف این کاربر اطمینان دارید؟ دسترسی کاربر به سیستم قطع خواهد شد.',
      confirmText: 'حذف کاربر',
      isDanger: true
    });

    if (confirmed) {
       setUsers(prev => prev.filter(u => u.id !== id));
       showToast('کاربر با موفقیت حذف شد', 'success');
    }
  };

  const restoreDatabase = (state: AppState) => {
    setTransactions(state.transactions || []);
    setUsers(state.users || [INITIAL_ADMIN]);
    setSettings(state.settings || INITIAL_SETTINGS);
    setCurrentUser(null); 
    showToast('دیتابیس با موفقیت بازگردانی شد. لطفاً مجددا وارد شوید.', 'success');
  };

  // --- Render ---
  const isLight = settings.theme === 'light';
  
  // Dynamic Background
  const backgroundClass = isLight 
    ? "bg-slate-50 text-slate-900" 
    : "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-purple-900 to-slate-900 text-slate-100";

  // Container Class handling the theme
  const containerClass = `flex h-screen overflow-hidden font-vazir relative ${backgroundClass} ${isLight ? 'light-mode' : ''}`;

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${backgroundClass}`}>
        <div className="flex flex-col items-center gap-4">
           <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
           <p className={isLight ? "text-slate-600" : "text-slate-300"}>در حال بارگذاری اطلاعات...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className={`h-screen w-full overflow-hidden ${backgroundClass} ${isLight ? 'light-mode' : ''}`}>
        <Login 
          users={users} 
          onLogin={handleLogin} 
          theme={settings.theme}
          toggleTheme={toggleTheme}
        />
      </div>
    );
  }

  return (
    <div className={containerClass}>
      
      {/* GLOBAL BACKGROUND BLOBS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className={`absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[100px] opacity-40 animate-pulse ${isLight ? 'bg-purple-300/60' : 'bg-purple-600/30'}`}></div>
          <div className={`absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[120px] opacity-40 animate-pulse delay-1000 ${isLight ? 'bg-blue-300/60' : 'bg-blue-600/30'}`}></div>
          <div className={`absolute top-[40%] left-[60%] w-[300px] h-[300px] rounded-full blur-[80px] opacity-30 animate-pulse delay-700 ${isLight ? 'bg-emerald-300/60' : 'bg-emerald-600/20'}`}></div>
      </div>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full glass-panel z-40 p-4 flex items-center justify-between border-b-0">
         <span className={`font-bold ${isLight ? 'text-slate-800' : 'text-white'}`}>مدیریت تنخواه</span>
         <button onClick={() => setSidebarOpen(!sidebarOpen)} className={isLight ? 'text-slate-800' : 'text-white'}>
           <Menu className="w-6 h-6" />
         </button>
      </div>

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(t) => { setActiveTab(t); setSidebarOpen(false); }} 
        userRole={currentUser.role}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        theme={settings.theme}
        toggleTheme={toggleTheme}
      />

      {/* Main Content */}
      <main 
        ref={mainContentRef}
        tabIndex={-1} 
        className="flex-1 overflow-y-auto p-4 md:p-8 pt-20 md:pt-8 transition-all outline-none relative z-10"
      >
        {activeTab === 'overview' && (
          <Overview 
            transactions={transactions} 
            settings={settings}
            addTransaction={addTransaction}
            updateTransaction={updateTransaction}
            deleteTransaction={deleteTransaction}
          />
        )}
        
        {activeTab === 'reports' && (
          <Reports transactions={transactions} />
        )}

        {activeTab === 'analysis' && (
           <Analysis transactions={transactions} theme={settings.theme} />
        )}

        {activeTab === 'settings' && (
           <Settings settings={settings} updateSettings={setSettings} />
        )}

        {activeTab === 'account' && (
           <Account currentUser={currentUser} onUpdateUser={updateUser} />
        )}

        {activeTab === 'admin' && currentUser.role === UserRole.ADMIN && (
           <AdminPanel users={users} addUser={addUser} deleteUser={deleteUser} />
        )}

        {activeTab === 'database' && (
           <DatabasePanel 
             appState={{ transactions, users, settings, currentUser }} 
             onRestore={restoreDatabase} 
           />
        )}
      </main>

      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
