
import { Transaction, Budget, Goal, Investment, Loan, Income } from '@/lib/types';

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

export const incomes: Income[] = [
    { id: 'inc1', source: 'Monthly Salary', amount: 85000, type: 'Salary', frequency: 'Monthly', nextPayday: '2024-08-31' },
    { id: 'inc2', source: 'Rental Income - Flat', amount: 25000, type: 'Rental', frequency: 'Monthly', nextPayday: '2024-08-05' },
    { id: 'inc3', source: 'Freelance Project', amount: 40000, type: 'Freelance', frequency: 'One-Time', nextPayday: '2024-08-15' },
    { id: 'inc4', source: 'FD Interest', amount: 12000, type: 'Investment', frequency: 'Yearly', nextPayday: '2024-09-30' },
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

export const goals: Goal[] = [
    { id: 'goal1', name: 'Goa Trip', targetAmount: 50000, savedAmount: 15000, targetDate: '2024-12-31' },
    { id: 'goal2', name: 'New iPhone', targetAmount: 120000, savedAmount: 40000, targetDate: '2025-03-31' },
    { id: 'goal3', name: 'Diwali Shopping', targetAmount: 25000, savedAmount: 26000, targetDate: '2024-10-20' },
];

export const investments: Investment[] = [
  { id: 'inv1', name: 'Reliance Industries', type: 'Equity', quantity: 10, purchasePrice: 2800, currentPrice: 2950 },
  { id: 'inv2', name: 'Tata Motors', type: 'Equity', quantity: 50, purchasePrice: 950, currentPrice: 990 },
  { id: 'inv3', name: 'Parag Parikh Flexi Cap', type: 'Mutual Fund', quantity: 100, purchasePrice: 75, currentPrice: 82 },
  { id: 'inv4', name: 'HDFC Bank', type: 'Equity', quantity: 25, purchasePrice: 1500, currentPrice: 1550 },
  { id: 'inv5', name: 'UTI Nifty 50 Index Fund', type: 'Mutual Fund', quantity: 500, purchasePrice: 150, currentPrice: 165 },
  { id: 'inv6', name: 'EPF Account', type: 'EPF', quantity: 1, purchasePrice: 350000, currentPrice: 410000 },
  { id: 'inv7', name: 'Public Provident Fund', type: 'PPF', quantity: 1, purchasePrice: 200000, currentPrice: 235000 },
  { id: 'inv8', name: 'ICICI Bank FD', type: 'Fixed Deposit', quantity: 1, purchasePrice: 100000, currentPrice: 107500 },
  { id: 'inv9', name: 'Company ESOPs', type: 'ESOP/RSU', quantity: 200, purchasePrice: 150, currentPrice: 450 },
  { id: 'inv10', name: '7.75% GOI Savings Bond', type: 'Bonds', quantity: 5, purchasePrice: 10000, currentPrice: 10250 },
  { id: 'inv11', name: 'Commercial Plot in Gurgaon', type: 'Land', quantity: 1, purchasePrice: 7500000, currentPrice: 9000000 },
  { id: 'inv12', name: '2BHK Apartment in Bangalore', type: 'Real Estate', quantity: 1, purchasePrice: 12000000, currentPrice: 13500000 },
];

export const loans: Loan[] = [
    { id: 'loan1', lender: 'HDFC Bank', type: 'Home', totalAmount: 5000000, amountPaid: 1200000, interestRate: 8.5, nextDueDate: '2024-08-05', loanTermYears: 20, startDate: '2021-06-01' },
    { id: 'loan2', lender: 'Bajaj Finance', type: 'Personal', totalAmount: 500000, amountPaid: 150000, interestRate: 14.0, nextDueDate: '2024-08-10', loanTermYears: 5, startDate: '2023-01-15' },
    { id: 'loan3', lender: 'Maruti Suzuki Finance', type: 'Car', totalAmount: 800000, amountPaid: 650000, interestRate: 9.2, nextDueDate: '2024-08-15', loanTermYears: 7, startDate: '2022-09-20' },
];
