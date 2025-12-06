import { Transaction, Budget } from '@/lib/types';

export const transactions: Transaction[] = [
  { id: 'txn1', date: '2024-07-28', merchant: 'Zomato', amount: 450, category: 'Food', type: 'debit', account: 'HDFC Bank' },
  { id: 'txn2', date: '2024-07-28', merchant: 'Uber', amount: 220, category: 'Transport', type: 'debit', account: 'ICICI UPI' },
  { id: 'txn3', date: '2024-07-27', merchant: 'Myntra', amount: 2500, category: 'Shopping', type: 'debit', account: 'SBI Credit Card' },
  { id: 'txn4', date: '2024-07-27', merchant: 'Salary Credit', amount: 75000, category: 'Other', type: 'credit', account: 'HDFC Bank' },
  { id: 'txn5', date: '2024-07-26', merchant: 'PVR Cinemas', amount: 880, category: 'Entertainment', type: 'debit', account: 'Paytm Wallet' },
  { id: 'txn6', date: '2024-07-26', merchant: 'BSES Bill', amount: 1800, category: 'Utilities', type: 'debit', account: 'ICICI UPI' },
  { id: 'txn7', date: '2024-07-25', merchant: 'Apollo Pharmacy', amount: 350, category: 'Health', type: 'debit', account: 'HDFC Bank' },
  { id: 'txn8', date: '2024-07-25', merchant: 'Swiggy Instamart', amount: 750, category: 'Food', type: 'debit', account: 'GPay' },
  { id: 'txn9', date: '2024-07-24', merchant: 'Delhi Metro', amount: 50, category: 'Transport', type: 'debit', account: 'Paytm Wallet' },
  { id: 'txn10', date: '2024-07-23', merchant: 'Amazon', amount: 1200, category: 'Shopping', type: 'debit', account: 'SBI Credit Card' },
  { id: 'txn11', date: '2024-07-22', merchant: 'Starbucks', amount: 600, category: 'Food', type: 'debit', account: 'HDFC Bank' },
  { id: 'txn12', date: '2024-07-21', merchant: 'Interest', amount: 120, category: 'Other', type: 'credit', account: 'HDFC Bank' },
];

export const budgets: Budget[] = [
  { category: 'Food', limit: 10000, spent: 4850 },
  { category: 'Shopping', limit: 15000, spent: 9200 },
  { category: 'Transport', limit: 5000, spent: 2100 },
  { category: 'Entertainment', limit: 4000, spent: 1500 },
  { category: 'Utilities', limit: 5000, spent: 3200 },
  { category: 'Health', limit: 3000, spent: 1100 },
];

export const userFinancialData = {
  transactionHistory: transactions.filter(t => t.type === 'debit').map(t => ({
    amount: t.amount,
    merchant: t.merchant,
    category: t.category,
    date: t.date,
  })),
  income: 75000,
  emiRatio: 0.2,
};
