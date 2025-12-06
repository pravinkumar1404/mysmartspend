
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
  type: 'Equity' | 'Mutual Fund' | 'PF' | 'PPF' | 'Bonds' | 'EPF' | 'ESOP/RSU' | 'Fixed Deposit' | 'Land' | 'Real Estate';
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
};

export type Loan = {
  id: string;
  lender: string;
  type: 'Personal' | 'Home' | 'Car' | 'Education';
  totalAmount: number;
  amountPaid: number;
  interestRate: number;
  nextDueDate: string;
  loanTermYears: number;
  startDate: string;
};

export type Income = {
    id: string;
    source: string;
    amount: number;
    type: 'Salary' | 'Rental' | 'Investment' | 'Freelance' | 'Gift' | 'Other';
    frequency: 'Monthly' | 'One-Time' | 'Yearly';
    nextPayday: string;
};
