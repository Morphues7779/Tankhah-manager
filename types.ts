export enum TransactionType {
  DEPOSIT = 'DEPOSIT', // شارژ/واریز
  EXPENSE = 'EXPENSE', // هزینه
}

export enum PaymentSource {
  PETTY_CASH = 'PETTY_CASH', // تنخواه
  PERSONAL = 'PERSONAL', // هزینه کرد (شخصی)
  OTHER = 'OTHER', // سایر منابع
}

export interface Transaction {
  id: string;
  docNumber: string; // YYYYMMDD-Index
  type: TransactionType;
  source: PaymentSource;
  date: string;
  amount: number; // For deposits
  totalPrice: number; // For expenses (quantity * unitPrice)
  quantity?: number;
  itemName?: string;
  unitPrice?: number;
  description: string;
  receiptImage?: string; // Base64
  createdAt: number;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  ACCOUNTANT = 'ACCOUNTANT',
}

export interface User {
  id: string;
  username: string;
  password: string; // In a real app, this should be hashed
  role: UserRole;
  fullName: string;
}

export interface AppSettings {
  itemCategories: string[];
  backupPath: string; // Simulated
  theme: 'dark' | 'light'; // Added theme support
}

export interface AppState {
  transactions: Transaction[];
  users: User[];
  currentUser: User | null;
  settings: AppSettings;
}