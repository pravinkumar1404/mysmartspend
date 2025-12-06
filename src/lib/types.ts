export type Transaction = {
  id: string;
  date: string;
  merchant: string;
  amount: number;
  category: 'Food' | 'Transport' | 'Shopping' | 'Entertainment' | 'Utilities' | 'Health' | 'Other';
  type: 'debit' | 'credit';
  account: string;
};

export type Budget = {
  category: Transaction['category'];
  limit: number;
  spent: number;
};

export type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
};

export type Investment = {
  id: string;
  name: string;
  type: 'Equity' | 'Mutual Fund';
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
};