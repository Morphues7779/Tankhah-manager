
import React, { useState } from 'react';
import { Transaction, PaymentSource, TransactionType } from '../types';
import { SOURCE_LABELS } from '../constants';
import { FileDown, Search, FilterX } from 'lucide-react';
import { exportToCSV } from '../utils/excelExport';

interface ReportsProps {
  transactions: Transaction[];
}

const Reports: React.FC<ReportsProps> = ({ transactions }) => {
  const [filterSource, setFilterSource] = useState<PaymentSource | 'ALL'>('ALL');
  const [filterType, setFilterType] = useState<'ALL' | TransactionType>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = transactions.filter(t => {
    if (filterSource !== 'ALL' && t.source !== filterSource) return false;
    if (filterType !== 'ALL' && t.type !== filterType) return false;
    
    // Simple string comparison works for Jalali dates in YYYY/MM/DD format
    if (startDate && t.date < startDate) return false;
    if (endDate && t.date > endDate) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchItem = t.itemName?.toLowerCase().includes(term);
      const matchDesc = t.description?.toLowerCase().includes(term);
      const matchDoc = t.docNumber.toLowerCase().includes(term);
      if (!matchItem && !matchDesc && !matchDoc) return false;
    }
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6 pb-10">
      {/* Filter Bar */}
      <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
        {/* Blob */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-500/20 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end relative z-10">
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-2">نوع تراکنش</label>
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'ALL' | TransactionType)}
              className="w-full p-2.5 text-sm glass-input rounded-xl outline-none"
            >
              <option className="dark:bg-slate-800" value="ALL">همه موارد</option>
              <option className="dark:bg-slate-800" value={TransactionType.DEPOSIT}>شارژ حساب (واریزی)</option>
              <option className="dark:bg-slate-800" value={TransactionType.EXPENSE}>هزینه‌ها</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-2">منبع پرداخت</label>
            <select 
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value as PaymentSource | 'ALL')}
              className="w-full p-2.5 text-sm glass-input rounded-xl outline-none"
            >
              <option className="dark:bg-slate-800" value="ALL">همه موارد</option>
              {Object.entries(SOURCE_LABELS).map(([key, label]) => (
                <option className="dark:bg-slate-800" key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-2">از تاریخ (شمسی)</label>
            <input 
              type="text"
              placeholder="1403/01/01"
              dir="ltr"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full p-2.5 text-sm glass-input rounded-xl outline-none"
            />
          </div>
          <div>
             <label className="block text-xs font-bold text-slate-400 mb-2">تا تاریخ (شمسی)</label>
             <input 
              type="text" 
              placeholder="1403/12/29"
              dir="ltr"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full p-2.5 text-sm glass-input rounded-xl outline-none"
            />
          </div>
          <div className="relative">
             <label className="block text-xs font-bold text-slate-400 mb-2">جستجو (کالا / توضیحات)</label>
             <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجو..."
              className="w-full p-2.5 pr-9 text-sm glass-input rounded-xl outline-none"
            />
            <Search className="w-4 h-4 absolute right-3 bottom-3 text-slate-400" />
          </div>
        </div>
        <div className="flex justify-between mt-5 pt-4 border-t border-white/10 relative z-10">
           <button 
             onClick={() => { setFilterSource('ALL'); setFilterType('ALL'); setStartDate(''); setEndDate(''); setSearchTerm(''); }}
             className="text-sm text-slate-400 hover:text-red-400 flex items-center gap-1 transition"
           >
             <FilterX className="w-4 h-4" />
             پاک کردن فیلترها
           </button>
           <button 
             onClick={() => exportToCSV(filteredData)}
             className="bg-emerald-600/80 hover:bg-emerald-600 text-white force-text-white text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 transition shadow-lg shadow-emerald-900/20 border border-white/10"
           >
             <FileDown className="w-4 h-4" />
             خروجی اکسل
           </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="glass-panel rounded-2xl overflow-hidden relative">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-white/5 text-slate-200 font-bold border-b border-white/10">
              <tr>
                <th className="p-4 whitespace-nowrap">شماره سند</th>
                <th className="p-4 whitespace-nowrap">تاریخ</th>
                <th className="p-4 whitespace-nowrap">نام جنس / نوع</th>
                <th className="p-4 whitespace-nowrap text-center">تعداد</th>
                <th className="p-4 whitespace-nowrap">قیمت کل (ریال)</th>
                <th className="p-4 whitespace-nowrap">منبع</th>
                <th className="p-4 whitespace-nowrap">توضیحات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredData.length > 0 ? filteredData.map((t) => (
                <tr key={t.id} className="hover:bg-white/5 transition text-slate-300">
                  <td className="p-4 font-mono text-slate-400">{t.docNumber}</td>
                  <td className="p-4 font-mono">{t.date}</td>
                  <td className="p-4 font-medium text-white">
                    {t.type === TransactionType.EXPENSE ? t.itemName : <span className="text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">شارژ حساب</span>}
                  </td>
                  <td className="p-4 text-center font-mono">{t.quantity || '-'}</td>
                  <td className={`p-4 font-bold font-mono ${t.type === TransactionType.DEPOSIT ? 'text-emerald-500' : 'text-slate-100'}`}>
                    {(t.type === TransactionType.EXPENSE ? t.totalPrice : t.amount).toLocaleString()}
                  </td>
                  <td className="p-4 text-xs text-slate-400">{SOURCE_LABELS[t.source]}</td>
                  <td className="p-4 text-slate-400 max-w-xs truncate">{t.description}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-500">موردی یافت نشد</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-white/10 text-xs text-slate-400 bg-black/10">
          تعداد نتایج: {filteredData.length}
        </div>
      </div>
    </div>
  );
};

export default Reports;
