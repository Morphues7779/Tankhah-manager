
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  message: string;
  type: NotificationType;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

interface NotificationContextType {
  showToast: (message: string, type?: NotificationType, duration?: number) => void;
  showConfirm: (options: ConfirmOptions) => Promise<boolean>;
  setTheme: (theme: 'dark' | 'light') => void;
  theme: 'dark' | 'light';
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // --- Theme State ---
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // --- Toast State ---
  const [toasts, setToasts] = useState<Toast[]>([]);

  // --- Confirm Modal State ---
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  // --- Toast Logic ---
  // Added duration parameter (default is 4000ms)
  const showToast = useCallback((message: string, type: NotificationType = 'success', duration: number = 4000) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // --- Confirm Logic ---
  const showConfirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmState({
        isOpen: true,
        options,
        resolve,
      });
    });
  }, []);

  const handleConfirm = () => {
    if (confirmState) {
      confirmState.resolve(true);
      setConfirmState(null);
    }
  };

  const handleCancel = () => {
    if (confirmState) {
      confirmState.resolve(false);
      setConfirmState(null);
    }
  };

  const isLight = theme === 'light';

  return (
    <NotificationContext.Provider value={{ showToast, showConfirm, setTheme, theme }}>
      {children}

      {/* 
          Using createPortal to render notifications outside the main app root.
          Using Max Z-Index (2147483647) to ensure it is always on top.
      */}
      {createPortal(
        <>
          {/* --- Toast Container --- */}
          <div 
            className="fixed bottom-5 left-5 flex flex-col gap-3 pointer-events-none font-vazir"
            style={{ zIndex: 2147483647 }} 
            dir="rtl"
          >
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`
                  pointer-events-auto min-w-[300px] max-w-md p-4 rounded-xl shadow-2xl border backdrop-blur-xl animate-fade-in flex items-start gap-3 transition-all
                  ${
                    isLight 
                    ? // Light Mode Styles - Solid Backgrounds to prevent bleed through
                      toast.type === 'success' ? 'bg-white border-emerald-200 text-emerald-900 shadow-emerald-500/20' :
                      toast.type === 'error' ? 'bg-white border-red-200 text-red-900 shadow-red-500/20' :
                      toast.type === 'info' ? 'bg-white border-blue-200 text-blue-900 shadow-blue-500/20' :
                      'bg-white border-amber-200 text-amber-900 shadow-amber-500/20'
                    : // Dark Mode Styles
                      toast.type === 'success' ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100' :
                      toast.type === 'error' ? 'bg-red-950/95 border-red-500/50 text-red-100' :
                      toast.type === 'info' ? 'bg-blue-950/95 border-blue-500/50 text-blue-100' :
                      'bg-amber-950/95 border-amber-500/50 text-amber-100'
                  }
                `}
              >
                <div className="mt-0.5 flex-shrink-0">
                  {toast.type === 'success' && <CheckCircle className={`w-5 h-5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />}
                  {toast.type === 'error' && <AlertCircle className={`w-5 h-5 ${isLight ? 'text-red-600' : 'text-red-400'}`} />}
                  {toast.type === 'info' && <Info className={`w-5 h-5 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />}
                  {toast.type === 'warning' && <AlertTriangle className={`w-5 h-5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />}
                </div>
                <p className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</p>
                <button onClick={() => removeToast(toast.id)} className="opacity-70 hover:opacity-100 transition flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* --- Confirm Modal --- */}
          {confirmState && (
            <div 
              className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4 font-vazir"
              style={{ zIndex: 2147483647 }}
            >
              <div className={`
                 w-full max-w-md p-6 rounded-2xl shadow-2xl scale-100 animate-scale-in border transition-colors relative
                 ${isLight 
                    ? 'bg-white border-slate-200 text-slate-900 shadow-[0_0_50px_rgba(0,0,0,0.2)]' 
                    : 'bg-slate-900 border-white/10 text-slate-100 shadow-black/80'}
              `}>
                <h3 className={`text-xl font-bold mb-3 flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {confirmState.options.isDanger ? (
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                  ) : (
                    <Info className="w-6 h-6 text-blue-500" />
                  )}
                  {confirmState.options.title}
                </h3>
                <p className={`text-sm leading-relaxed mb-8 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  {confirmState.options.message}
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={handleCancel}
                    className={`
                      px-5 py-2.5 rounded-xl transition text-sm font-medium
                      ${isLight ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-white/5 text-slate-300 hover:bg-white/10'}
                    `}
                  >
                    {confirmState.options.cancelText || 'انصراف'}
                  </button>
                  <button
                    onClick={handleConfirm}
                    className={`px-6 py-2.5 rounded-xl text-white shadow-lg transition text-sm font-bold flex items-center gap-2 ${
                      confirmState.options.isDanger 
                        ? 'bg-red-600 hover:bg-red-500 shadow-red-900/30' 
                        : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30'
                    }`}
                  >
                    {confirmState.options.confirmText || 'تایید'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>,
        document.body
      )}
    </NotificationContext.Provider>
  );
};
