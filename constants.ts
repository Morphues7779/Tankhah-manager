import { AppSettings, User, UserRole, PaymentSource } from './types';

export const DEFAULT_CATEGORIES = [
  'لوازم اداری',
  'پذیرایی',
  'حمل و نقل',
  'تعمیرات',
  'تجهیزات',
  'خدمات نظافت',
  'اینترنت و تلفن',
  'سایر'
];

export const INITIAL_SETTINGS: AppSettings = {
  itemCategories: DEFAULT_CATEGORIES,
  backupPath: 'C:\\Backups\\PettyCash', // Simulated default
  theme: 'dark',
};

export const INITIAL_ADMIN: User = {
  id: 'admin-1',
  username: 'admin',
  password: '123',
  role: UserRole.ADMIN,
  fullName: 'مدیر سیستم',
};

export const SOURCE_LABELS: Record<PaymentSource, string> = {
  [PaymentSource.PETTY_CASH]: 'تنخواه',
  [PaymentSource.PERSONAL]: 'هزینه کرد',
  [PaymentSource.OTHER]: 'سایر منابع',
};