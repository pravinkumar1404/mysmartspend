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
