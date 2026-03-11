// 用户相关
export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  username: string;
}

// 分类相关
export interface Category {
  id?: number;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE';

// 交易记录相关
export interface Transaction {
  id?: number;
  amount: number;
  type: TransactionType;
  categoryId: number;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  description?: string;
  transactionDate: string;
  createdAt?: string;
}

// 预算相关
export interface Budget {
  id?: number;
  categoryId: number;
  categoryName?: string;
  amount: number;
  spentAmount?: number;
  year: number;
  month: number;
  percentage?: number;
}

// 统计相关
export interface Statistics {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categoryStats: CategoryStat[];
  dailyStats: DailyStat[];
}

export interface CategoryStat {
  categoryId: number;
  categoryName: string;
  icon?: string;
  color?: string;
  amount: number;
  percentage: number;
}

export interface DailyStat {
  date: string;
  income: number;
  expense: number;
}

// 分页相关
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}