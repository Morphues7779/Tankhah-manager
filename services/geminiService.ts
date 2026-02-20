import { GoogleGenAI } from "@google/genai";
import { Transaction, PaymentSource, TransactionType } from '../types';

export const analyzeFinancialData = async (transactions: Transaction[]): Promise<string> => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    return "کلید API یافت نشد. لطفاً تنظیمات محیطی را بررسی کنید.";
  }

  const ai = new GoogleGenAI({ apiKey });

  // Prepare data summary for the prompt
  const now = new Date();
  const currentMonth = now.getMonth();
  
  const totalExpenses = transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.totalPrice, 0);
    
  const totalDeposits = transactions
    .filter(t => t.type === TransactionType.DEPOSIT)
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalDeposits - totalExpenses;

  const expensesBySource = transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc, t) => {
      acc[t.source] = (acc[t.source] || 0) + t.totalPrice;
      return acc;
    }, {} as Record<string, number>);

  const prompt = `
    شما یک تحلیلگر مالی هوشمند برای یک سیستم مدیریت تنخواه هستید.
    لطفاً داده‌های زیر را تحلیل کنید و یک گزارش مدیریتی کوتاه و کاربردی به زبان فارسی ارائه دهید.
    نقاط قوت، ضعف و هشدارهای لازم را بیان کنید.

    خلاصه وضعیت:
    - کل دریافتی: ${totalDeposits.toLocaleString()} ریال
    - کل هزینه: ${totalExpenses.toLocaleString()} ریال
    - مانده: ${balance.toLocaleString()} ریال
    
    هزینه به تفکیک منبع:
    ${Object.entries(expensesBySource).map(([k, v]) => `- ${k}: ${v.toLocaleString()} ریال`).join('\n')}

    تعداد کل تراکنش ها: ${transactions.length}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });
    
    return response.text || "خطا در دریافت تحلیل.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "خطا در ارتباط با هوش مصنوعی. لطفاً اتصال اینترنت خود را بررسی کنید.";
  }
};
