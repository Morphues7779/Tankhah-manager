
import React, { useState, useRef } from 'react';
import { Transaction, TransactionType, PaymentSource, AppSettings } from '../types';
import { PlusCircle, Upload, Banknote, Wallet, CreditCard, History, ChevronUp, ChevronDown, Image as ImageIcon, X, Activity, Edit2, Trash2, RefreshCw } from 'lucide-react';
import { SOURCE_LABELS } from '../constants';
import jalaali from 'jalaali-js';
import { numberToWords } from '../utils/numberToPersian';

interface OverviewProps {
  transactions: Transaction[];
  settings: AppSettings;
  addTransaction: (t: Omit<Transaction, 'id' | 'docNumber' | 'createdAt'>) => void;
  updateTransaction: (id: string, t: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
}

const Overview: React.FC<OverviewProps> = ({ transactions, settings, addTransaction, updateTransaction, deleteTransaction }) => {
  // Helper to get today's date in YYYY/MM/DD format (Jalali)
  const getDefaultDate = () => {
    const today = new Date();
    const j = jalaali.toJalaali(today);
    return `${j.jy}/${String(j.jm).padStart(2, '0')}/${String(j.jd).padStart(2, '0')}`;
  };

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);

  // Deposit State
  const [depositDate, setDepositDate] = useState(getDefaultDate());
  const [depositAmount, setDepositAmount] = useState<number | ''>('');
  const [depositSource, setDepositSource] = useState<PaymentSource>(PaymentSource.PETTY_CASH);
  const [depositDesc, setDepositDesc] = useState('');
  const [showDepositHistory, setShowDepositHistory] = useState(false);

  // Expense State
  const [expSource, setExpSource] = useState<PaymentSource>(PaymentSource.PETTY_CASH);
  const [expDate, setExpDate] = useState(getDefaultDate());
  const [expQuantity, setExpQuantity] = useState<number | ''>(1);
  const [expItem, setExpItem] = useState(settings.itemCategories[0] || '');
  const [expUnitPrice, setExpUnitPrice] = useState<number | ''>('');
  const [expDesc, setExpDesc] = useState('');
  const [expImage, setExpImage] = useState<string | undefined>(undefined);
  const [showExpenseHistory, setShowExpenseHistory] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Card Flip State
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  // Image Preview State
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Calculations
  const calculateStats = (source: PaymentSource) => {
    const sourceTransactions = transactions.filter(t => t.source === source);
    const totalReceived = sourceTransactions
      .filter(t => t.type === TransactionType.DEPOSIT)
      .reduce((sum, t) => sum + t.amount, 0);
    const totalSpent = sourceTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.totalPrice, 0);
    return {
      received: totalReceived,
      spent: totalSpent,
      balance: totalReceived - totalSpent
    };
  };

  const stats = {
    [PaymentSource.PETTY_CASH]: calculateStats(PaymentSource.PETTY_CASH),
    [PaymentSource.PERSONAL]: calculateStats(PaymentSource.PERSONAL),
    [PaymentSource.OTHER]: calculateStats(PaymentSource.OTHER),
  };

  const globalStats = Object.values(stats).reduce((acc, curr) => ({
    received: acc.received + curr.received,
    spent: acc.spent + curr.spent,
    balance: acc.balance + curr.balance
  }), { received: 0, spent: 0, balance: 0 });

  // Handle Edit Mode
  const handleEditClick = (t: Transaction) => {
    setEditingId(t.id);
    if (t.type === TransactionType.DEPOSIT) {
      setDepositSource(t.source);
      setDepositDate(t.date);
      setDepositAmount(t.amount);
      setDepositDesc(t.description);
      // Ensure the history is visible so user knows what they are editing
      setShowDepositHistory(true);
      // Scroll to form (optional, for better UX)
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setExpSource(t.source);
      setExpDate(t.date);
      setExpQuantity(t.quantity || 1);
      setExpItem(t.itemName || '');
      setExpUnitPrice(t.unitPrice || 0);
      setExpDesc(t.description);
      setExpImage(t.receiptImage);
      setShowExpenseHistory(true);
      window.scrollTo({ top: 300, behavior: 'smooth' }); // Approximate scroll
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    // Reset Deposit
    setDepositAmount('');
    setDepositDate(getDefaultDate());
    setDepositDesc('');
    // Reset Expense
    setExpUnitPrice('');
    setExpQuantity(1);
    setExpDate(getDefaultDate());
    setExpDesc('');
    setExpImage(undefined);
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || !depositDate) return;

    if (editingId) {
      updateTransaction(editingId, {
        source: depositSource,
        date: depositDate,
        amount: Number(depositAmount),
        description: depositDesc || 'شارژ حساب',
      });
      setEditingId(null);
    } else {
      addTransaction({
        type: TransactionType.DEPOSIT,
        source: depositSource,
        date: depositDate,
        amount: Number(depositAmount),
        totalPrice: 0,
        description: depositDesc || 'شارژ حساب',
      });
    }

    setDepositAmount('');
    setDepositDate(getDefaultDate());
    setDepositDesc('');
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expUnitPrice || !expDate || !expQuantity) return;

    if (editingId) {
       updateTransaction(editingId, {
        source: expSource,
        date: expDate,
        totalPrice: Number(expUnitPrice) * Number(expQuantity),
        quantity: Number(expQuantity),
        itemName: expItem,
        unitPrice: Number(expUnitPrice),
        description: expDesc,
        receiptImage: expImage
       });
       setEditingId(null);
    } else {
      addTransaction({
        type: TransactionType.EXPENSE,
        source: expSource,
        date: expDate,
        amount: 0,
        totalPrice: Number(expUnitPrice) * Number(expQuantity),
        quantity: Number(expQuantity),
        itemName: expItem,
        unitPrice: Number(expUnitPrice),
        description: expDesc,
        receiptImage: expImage
      });
    }
    
    // Reset
    setExpUnitPrice('');
    setExpQuantity(1);
    setExpDate(getDefaultDate());
    setExpDesc('');
    setExpImage(undefined);
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setExpImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onloadend = () => setExpImage(reader.result as string);
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  // Helper to handle currency input change
  const handleCurrencyChange = (val: string, setter: (num: number | '') => void) => {
    const rawValue = val.replace(/[^0-9]/g, '');
    setter(rawValue ? Number(rawValue) : '');
  };

  const expenseTotal = (Number(expQuantity) || 0) * (Number(expUnitPrice) || 0);

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div 
            className="relative bg-slate-900 border border-white/10 rounded-2xl p-2 max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl" 
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-3 border-b border-white/10 mb-2 bg-white/5 rounded-t-xl">
               <h3 className="text-white font-bold flex items-center gap-2">
                 <ImageIcon className="w-5 h-5 text-emerald-400" />
                 تصویر پیوست
               </h3>
               <button 
                 onClick={() => setPreviewImage(null)} 
                 className="text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg transition"
               >
                 <X className="w-5 h-5" />
               </button>
            </div>
            <div className="flex-1 overflow-auto p-2 flex items-center justify-center bg-black/40 rounded-xl">
              <img src={previewImage} alt="Receipt" className="max-w-full max-h-[70vh] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { key: PaymentSource.PETTY_CASH, icon: Wallet, color: 'from-emerald-500/80 to-emerald-700/80', iconColor: 'text-emerald-200' },
          { key: PaymentSource.PERSONAL, icon: CreditCard, color: 'from-blue-500/80 to-blue-700/80', iconColor: 'text-blue-200' },
          { key: PaymentSource.OTHER, icon: Banknote, color: 'from-amber-500/80 to-amber-700/80', iconColor: 'text-amber-200' },
        ].map(({ key, icon: Icon, color, iconColor }) => {
          const isFlipped = flippedCards[key];
          
          return (
            <div 
              key={key} 
              onClick={() => setFlippedCards(prev => ({ ...prev, [key]: !prev[key] }))}
              className="glass-panel rounded-2xl overflow-hidden relative group cursor-pointer transition-all duration-300 transform hover:scale-[1.02] shadow-lg"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${isFlipped ? 'from-slate-700 to-slate-900' : color} opacity-20 group-hover:opacity-30 transition hidden dark:block`}></div>
              <div className="p-4 flex justify-between items-center border-b border-white/5 relative z-10">
                <h3 className="font-bold text-lg text-white">
                  {isFlipped ? 'آمار کل سیستم' : SOURCE_LABELS[key as PaymentSource]}
                </h3>
                <div className={`p-2 rounded-lg bg-white/10 ${isFlipped ? 'text-indigo-300' : iconColor}`}>
                   {isFlipped ? <Activity className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                </div>
              </div>
              <div className="p-5 space-y-3 text-sm relative z-10">
                {isFlipped ? (
                   <>
                      <div className="flex justify-between text-slate-300">
                        <span>مجموع دریافتی‌ها:</span>
                        <span className="font-mono text-emerald-300">{globalStats.received.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>مجموع هزینه‌ها:</span>
                        <span className="font-mono text-red-300">{globalStats.spent.toLocaleString()}</span>
                      </div>
                      <div className="pt-3 border-t border-white/10 flex justify-between font-bold text-white text-base">
                        <span>مانده کل:</span>
                        <span className="font-mono">{globalStats.balance.toLocaleString()} ریال</span>
                      </div>
                   </>
                ) : (
                   <>
                      <div className="flex justify-between text-slate-300">
                        <span>دریافتی کل:</span>
                        <span className="font-mono text-emerald-300">{stats[key as PaymentSource].received.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>هزینه کل:</span>
                        <span className="font-mono text-red-300">{stats[key as PaymentSource].spent.toLocaleString()}</span>
                      </div>
                      <div className="pt-3 border-t border-white/10 flex justify-between font-bold text-white text-base">
                        <span>مانده:</span>
                        <span className="font-mono">{stats[key as PaymentSource].balance.toLocaleString()} ریال</span>
                      </div>
                   </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charge / Deposit Management */}
      <div className={`glass-panel p-6 rounded-2xl relative overflow-hidden transition-all ${editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.DEPOSIT ? 'ring-2 ring-emerald-400 shadow-2xl shadow-emerald-900/40 scale-[1.01]' : ''}`}>
        {/* Glow effect */}
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px] pointer-events-none hidden dark:block"></div>

        <div className="flex justify-between items-center mb-6 relative z-10">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                 <PlusCircle className="w-6 h-6" />
              </div>
              {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.DEPOSIT ? 'ویرایش واریزی' : 'مدیریت شارژ و واریز'}
            </h2>
            {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.DEPOSIT && (
              <button onClick={cancelEdit} className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition flex items-center gap-1">
                <X className="w-4 h-4" /> انصراف
              </button>
            )}
        </div>

        <form onSubmit={handleDepositSubmit} className="relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-5">
            <div>
               <label className="block text-sm font-medium text-slate-300 mb-2">نوع واریزی</label>
               <select 
                value={depositSource}
                onChange={(e) => setDepositSource(e.target.value as PaymentSource)}
                className="w-full p-3 glass-input rounded-xl outline-none"
               >
                 <option className="dark:bg-slate-800 dark:text-white" value={PaymentSource.PETTY_CASH}>تنخواه</option>
                 <option className="dark:bg-slate-800 dark:text-white" value={PaymentSource.PERSONAL}>هزینه کرد</option>
                 <option className="dark:bg-slate-800 dark:text-white" value={PaymentSource.OTHER}>سایر منابع</option>
               </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">تاریخ (شمسی)</label>
              <input 
                type="text" 
                required
                placeholder="1403/01/01"
                dir="ltr"
                value={depositDate}
                onChange={(e) => setDepositDate(e.target.value)}
                className="w-full p-3 glass-input rounded-xl outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">مبلغ (ریال)</label>
              <input 
                type="text" 
                required
                placeholder="0"
                value={depositAmount ? Number(depositAmount).toLocaleString() : ''}
                onChange={(e) => handleCurrencyChange(e.target.value, setDepositAmount)}
                className="w-full p-3 glass-input rounded-xl outline-none dir-ltr"
              />
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">توضیحات</label>
              <input 
                type="text" 
                placeholder="اختیاری..."
                value={depositDesc}
                onChange={(e) => setDepositDesc(e.target.value)}
                className="w-full p-3 glass-input rounded-xl outline-none"
              />
            </div>
          </div>
          
          <div className="flex justify-end pt-5 border-t border-white/10 mt-6 items-center gap-4">
             <div className="text-lg font-medium ml-auto text-slate-200">
                مبلغ کل: <span className="text-white font-bold text-xl">{depositAmount ? numberToWords(depositAmount) : 'صفر'}</span> ریال
             </div>
             {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.DEPOSIT && (
                <button type="button" onClick={cancelEdit} className="bg-slate-500/20 hover:bg-slate-500/40 text-slate-200 py-3 px-6 rounded-xl transition font-medium border border-white/10">
                  انصراف
                </button>
             )}
             <button type="submit" className={`py-3 px-10 rounded-xl transition font-bold shadow-lg border border-white/10 ${editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.DEPOSIT ? 'bg-amber-600 hover:bg-amber-500 text-white force-text-white shadow-amber-900/20' : 'bg-emerald-600 hover:bg-emerald-500 text-white force-text-white shadow-emerald-900/20'}`}>
               {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.DEPOSIT ? (
                 <span className="flex items-center gap-2"><RefreshCw className="w-5 h-5" /> بروزرسانی واریزی</span>
               ) : 'ثبت واریزی'}
             </button>
          </div>
        </form>

        {/* Deposit History Dropdown */}
        <div className="mt-2 border-t border-white/5 pt-2 relative z-10 text-center">
           <button 
             type="button"
             onClick={() => setShowDepositHistory(!showDepositHistory)}
             className="inline-flex items-center justify-center gap-2 text-slate-400 hover:text-emerald-400 transition text-xs py-1 group"
           >
             {showDepositHistory ? <ChevronUp className="w-3 h-3 group-hover:-translate-y-0.5 transition" /> : <History className="w-3 h-3" />}
             <span>{showDepositHistory ? 'بستن لیست واریزی‌ها' : 'مشاهده واریزی‌های اخیر'}</span>
           </button>
           
           {showDepositHistory && (
             <div className="mt-2 bg-black/5 dark:bg-black/20 rounded-xl overflow-hidden border border-white/5 animate-fade-in text-right">
               <div className="max-h-64 overflow-y-auto custom-scrollbar">
                 <table className="w-full text-xs md:text-sm text-right">
                   <thead className="bg-white/5 text-slate-400 sticky top-0 backdrop-blur-md z-10">
                     <tr>
                        <th className="p-3">تاریخ</th>
                        <th className="p-3">منبع</th>
                        <th className="p-3">مبلغ (ریال)</th>
                        <th className="p-3">توضیحات</th>
                        <th className="p-3 text-center">عملیات</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5 text-slate-300">
                      {transactions.filter(t => t.type === TransactionType.DEPOSIT).length === 0 && (
                        <tr><td colSpan={5} className="p-4 text-center text-slate-500">موردی یافت نشد</td></tr>
                      )}
                      {transactions
                        .filter(t => t.type === TransactionType.DEPOSIT)
                        .sort((a, b) => b.createdAt - a.createdAt)
                        .map(t => (
                          <tr key={t.id} className={`hover:bg-white/5 transition ${editingId === t.id ? 'bg-emerald-500/10' : ''}`}>
                             <td className="p-3 font-mono">{t.date}</td>
                             <td className="p-3">{SOURCE_LABELS[t.source]}</td>
                             <td className="p-3 text-emerald-400 font-mono">{t.amount.toLocaleString()}</td>
                             <td className="p-3 truncate max-w-[200px]">{t.description}</td>
                             <td className="p-3 flex items-center justify-center gap-2">
                                <button 
                                  onClick={() => handleEditClick(t)}
                                  className="text-amber-400 hover:bg-amber-500/10 p-1.5 rounded-lg transition"
                                  title="ویرایش"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => deleteTransaction(t.id)}
                                  className="text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg transition"
                                  title="حذف"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                             </td>
                          </tr>
                        ))}
                   </tbody>
                 </table>
               </div>
             </div>
           )}
        </div>
      </div>

      {/* Expense Registration */}
      <div className={`glass-panel p-6 rounded-2xl relative overflow-hidden transition-all ${editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.EXPENSE ? 'ring-2 ring-red-400 shadow-2xl shadow-red-900/40 scale-[1.01]' : ''}`}>
        {/* Glow effect */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-red-500/20 rounded-full blur-[80px] pointer-events-none hidden dark:block"></div>

        <div className="flex justify-between items-center mb-6 relative z-10">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
               <div className="p-2 bg-red-500/20 rounded-lg text-red-400">
                 <Banknote className="w-6 h-6" />
               </div>
               {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.EXPENSE ? 'ویرایش هزینه' : 'ثبت هزینه ها'}
            </h2>
            {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.EXPENSE && (
              <button onClick={cancelEdit} className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition flex items-center gap-1">
                <X className="w-4 h-4" /> انصراف
              </button>
            )}
        </div>

        <form onSubmit={handleExpenseSubmit} onPaste={handlePaste} className="relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">منبع پرداخت</label>
              <select 
                value={expSource}
                onChange={(e) => setExpSource(e.target.value as PaymentSource)}
                className="w-full p-3 glass-input rounded-xl outline-none"
              >
                <option className="dark:bg-slate-800 dark:text-white" value={PaymentSource.PETTY_CASH}>تنخواه</option>
                <option className="dark:bg-slate-800 dark:text-white" value={PaymentSource.PERSONAL}>هزینه کرد</option>
                <option className="dark:bg-slate-800 dark:text-white" value={PaymentSource.OTHER}>سایر منابع</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">تاریخ (شمسی)</label>
              <input 
                type="text" 
                required
                placeholder="1403/01/01"
                dir="ltr"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
                className="w-full p-3 glass-input rounded-xl outline-none"
              />
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">نام کالا / خدمات</label>
              <select 
                value={expItem}
                onChange={(e) => setExpItem(e.target.value)}
                className="w-full p-3 glass-input rounded-xl outline-none"
              >
                {settings.itemCategories.map(cat => (
                  <option className="dark:bg-slate-800 dark:text-white" key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">تعداد</label>
              <input 
                type="number" 
                required
                min="1"
                placeholder="1"
                value={expQuantity}
                onChange={(e) => setExpQuantity(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-3 glass-input rounded-xl outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-5">
             <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">قیمت واحد (ریال)</label>
              <input 
                type="text" 
                required
                placeholder="0"
                value={expUnitPrice ? Number(expUnitPrice).toLocaleString() : ''}
                onChange={(e) => handleCurrencyChange(e.target.value, setExpUnitPrice)}
                className="w-full p-3 glass-input rounded-xl outline-none dir-ltr"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">توضیحات</label>
              <input 
                type="text" 
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                className="w-full p-3 glass-input rounded-xl outline-none"
                placeholder="توضیحات تکمیلی..."
              />
            </div>
             <div className="flex items-end">
               <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
               />
               <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                className={`w-full p-3 border border-dashed rounded-xl flex items-center justify-center gap-2 transition h-[50px] ${expImage ? 'border-green-500/50 text-green-400 bg-green-500/10' : 'border-white/20 text-slate-400 hover:bg-white/5'}`}
               >
                 <Upload className="w-4 h-4" />
                 {expImage ? 'عکس پیوست شد' : 'پیوست عکس / رسید'}
               </button>
            </div>
          </div>
          
          <div className="flex justify-end pt-5 border-t border-white/10 mt-6 items-center gap-4">
             <div className="text-lg font-medium ml-auto text-slate-200">
                مبلغ کل: <span className="text-white font-bold text-xl">{expenseTotal ? numberToWords(expenseTotal) : 'صفر'}</span> ریال
             </div>
             {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.EXPENSE && (
                <button type="button" onClick={cancelEdit} className="bg-slate-500/20 hover:bg-slate-500/40 text-slate-200 py-3 px-6 rounded-xl transition font-medium border border-white/10">
                  انصراف
                </button>
             )}
             <button type="submit" className={`py-3 px-10 rounded-xl transition font-bold shadow-lg border border-white/10 ${editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.EXPENSE ? 'bg-amber-600 hover:bg-amber-500 text-white force-text-white shadow-amber-900/20' : 'bg-red-600 hover:bg-red-500 text-white force-text-white shadow-red-900/20'}`}>
                {editingId && transactions.find(t => t.id === editingId)?.type === TransactionType.EXPENSE ? (
                 <span className="flex items-center gap-2"><RefreshCw className="w-5 h-5" /> بروزرسانی هزینه</span>
               ) : 'ثبت هزینه'}
             </button>
          </div>
        </form>

        {/* Expense History Dropdown */}
        <div className="mt-2 border-t border-white/5 pt-2 relative z-10 text-center">
           <button 
             type="button"
             onClick={() => setShowExpenseHistory(!showExpenseHistory)}
             className="inline-flex items-center justify-center gap-2 text-slate-400 hover:text-red-400 transition text-xs py-1 group"
           >
             {showExpenseHistory ? <ChevronUp className="w-3 h-3 group-hover:-translate-y-0.5 transition" /> : <History className="w-3 h-3" />}
             <span>{showExpenseHistory ? 'بستن لیست هزینه‌ها' : 'مشاهده هزینه‌های اخیر'}</span>
           </button>
           
           {showExpenseHistory && (
             <div className="mt-2 bg-black/5 dark:bg-black/20 rounded-xl overflow-hidden border border-white/5 animate-fade-in text-right">
               <div className="max-h-64 overflow-y-auto custom-scrollbar">
                 <table className="w-full text-xs md:text-sm text-right">
                   <thead className="bg-white/5 text-slate-400 sticky top-0 backdrop-blur-md z-10">
                     <tr>
                        <th className="p-3">تاریخ</th>
                        <th className="p-3">کالا/خدمات</th>
                        <th className="p-3 text-center">تعداد</th>
                        <th className="p-3">قیمت کل (ریال)</th>
                        <th className="p-3">منبع</th>
                        <th className="p-3 text-center">پیوست</th>
                        <th className="p-3 text-center">عملیات</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5 text-slate-300">
                      {transactions.filter(t => t.type === TransactionType.EXPENSE).length === 0 && (
                        <tr><td colSpan={7} className="p-4 text-center text-slate-500">موردی یافت نشد</td></tr>
                      )}
                      {transactions
                        .filter(t => t.type === TransactionType.EXPENSE)
                        .sort((a, b) => b.createdAt - a.createdAt)
                        .map(t => (
                          <tr key={t.id} className={`hover:bg-white/5 transition ${editingId === t.id ? 'bg-red-500/10' : ''}`}>
                             <td className="p-3 font-mono">{t.date}</td>
                             <td className="p-3 font-medium text-white">{t.itemName}</td>
                             <td className="p-3 text-center font-mono">{t.quantity}</td>
                             <td className="p-3 font-mono">{t.totalPrice.toLocaleString()}</td>
                             <td className="p-3 text-xs text-slate-400">{SOURCE_LABELS[t.source]}</td>
                             <td className="p-3 text-center">
                               {t.receiptImage ? (
                                 <button 
                                   onClick={() => setPreviewImage(t.receiptImage!)}
                                   className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 p-1 rounded transition"
                                   title="مشاهده پیوست"
                                 >
                                   <ImageIcon className="w-4 h-4" />
                                 </button>
                               ) : (
                                 <span className="text-slate-600">-</span>
                               )}
                             </td>
                             <td className="p-3 flex items-center justify-center gap-2">
                                <button 
                                  onClick={() => handleEditClick(t)}
                                  className="text-amber-400 hover:bg-amber-500/10 p-1.5 rounded-lg transition"
                                  title="ویرایش"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => deleteTransaction(t.id)}
                                  className="text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg transition"
                                  title="حذف"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                             </td>
                          </tr>
                        ))}
                   </tbody>
                 </table>
               </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default Overview;
