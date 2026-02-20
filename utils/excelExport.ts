import { Transaction, TransactionType } from '../types';
import { SOURCE_LABELS } from '../constants';

export const exportToCSV = (transactions: Transaction[]) => {
  // Headers
  const headers = ['شماره سند', 'تاریخ', 'نام جنس', 'تعداد', 'مبلغ کل (ریال)', 'توضیحات', 'منبع پرداخت'];
  
  // Data rows
  const rows = transactions.map(t => [
    t.docNumber,
    t.date,
    t.type === TransactionType.EXPENSE ? (t.itemName || '-') : 'واریزی',
    t.type === TransactionType.EXPENSE ? (t.quantity || 0) : '-',
    t.type === TransactionType.EXPENSE ? t.totalPrice : t.amount,
    t.description,
    SOURCE_LABELS[t.source]
  ]);

  // Combine with BOM for UTF-8 support in Excel
  const csvContent = "\uFEFF" + 
    [headers, ...rows]
    .map(e => e.join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `PettyCash_Report_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};