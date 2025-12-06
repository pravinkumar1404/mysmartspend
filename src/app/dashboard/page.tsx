'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  CircleDollarSign,
  CreditCard,
  IndianRupee,
  Sparkles,
  TrendingUp,
  Scale,
  Landmark,
  PiggyBank,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { transactions, userFinancialData, loans, investments, incomes } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { SpendingChart } from '@/components/dashboard/spending-chart';
import { initialAccounts } from '@/app/dashboard/accounts/page';


function SpendingPrediction() {
  const prediction = {
    predictedSpending: "Based on your recent history, we predict a similar spending pattern for the next 30 days, with potential increases in 'Shopping' and 'Food' categories.",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Next 30-Day Forecast</CardTitle>
        <CardDescription>AI-powered spending prediction.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm">{prediction.predictedSpending}</p>
      </CardContent>
    </Card>
  );
}

function SavingsSuggestions() {
  const suggestions = {
    savingsSuggestions: [
      { suggestion: 'Review your subscription services for potential cuts.', potentialSavings: 1200 },
      { suggestion: 'Try cooking at home more often to reduce food delivery expenses.', potentialSavings: 3000 },
      { suggestion: 'Compare your mobile/internet plans for a cheaper alternative.', potentialSavings: 500 },
    ],
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Savings Suggestions</CardTitle>
        <CardDescription>Personalized tips to save more.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {suggestions.savingsSuggestions.slice(0, 3).map((s, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Sparkles className="h-5 w-5" />
            </div>
            <div className="grid gap-0.5">
              <p className="font-medium text-sm">{s.suggestion}</p>
              <p className="text-xs text-muted-foreground">
                Potential Savings: Rs {s.potentialSavings.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function FraudAlert() {
  const potentialFraud = {
    isFraudulent: true,
    alertMessage: 'Unusual high-value transaction from an unrecognized merchant. Please review immediately.'
  };

  if (!potentialFraud.isFraudulent) return null;

  return (
    <Card className="border-destructive">
      <CardHeader>
        <CardTitle className="text-destructive">Fraud Alert</CardTitle>
        <CardDescription>{potentialFraud.alertMessage}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button size="sm" variant="destructive">
          Review Transaction
        </Button>
      </CardContent>
    </Card>
  );
}


export default function DashboardPage() {
  const totalSpending = userFinancialData.transactionHistory
    .filter((t) => (t.amount > 0 && t.type === 'debit'))
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalIncome = incomes
    .filter(i => i.frequency === 'Monthly')
    .reduce((sum, i) => sum + i.amount, 0);

  const totalSavingsThisMonth = totalIncome - totalSpending;
  const lastMonthSavings = 28500; // Placeholder for last month's savings

  const totalInvestmentValue = investments.reduce((acc, inv) => acc + inv.currentPrice * inv.quantity, 0);
  const totalSavings = initialAccounts.filter(acc => acc.type === 'Savings').reduce((acc, a) => acc + a.balance, 0);
  
  const totalLoanLiability = loans.reduce((acc, loan) => acc + (loan.totalAmount - loan.amountPaid), 0);
  const totalCreditCardLiability = initialAccounts.filter(acc => acc.type === 'Credit').reduce((acc, a) => acc + Math.abs(a.balance), 0);
  
  const totalAssets = totalInvestmentValue + totalSavings;
  const totalLiabilities = totalLoanLiability + totalCreditCardLiability;
  const netWorth = totalAssets - totalLiabilities;


  return (
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Worth</CardTitle>
              <Scale className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Rs {netWorth.toLocaleString('en-IN')}</div>
              <p className="text-xs text-muted-foreground">Your financial snapshot</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
              <PiggyBank className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Rs {totalAssets.toLocaleString('en-IN')}</div>
              <p className="text-xs text-muted-foreground">Investments + Savings</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Liabilities</CardTitle>
              <Landmark className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Rs {totalLiabilities.toLocaleString('en-IN')}</div>
              <p className="text-xs text-muted-foreground">Loans + Credit Card Dues</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month's Income</CardTitle>
              <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Rs {totalIncome.toLocaleString('en-IN')}</div>
              <p className="text-xs text-muted-foreground">Based on your salary input</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month's Spending</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Rs {totalSpending.toLocaleString('en-IN')}</div>
              <p className="text-xs text-muted-foreground">+10.5% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month's Savings</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${totalSavingsThisMonth >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                Rs {totalSavingsThisMonth.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-muted-foreground">Income minus spending</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Month's Savings</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                Rs {lastMonthSavings.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-muted-foreground">A good benchmark!</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Spending Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <SpendingChart />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  You have made {transactions.length} transactions this month.
                </CardDescription>
              </div>
              <Button asChild size="sm" className="ml-auto gap-1">
                <Link href="/dashboard/transactions">
                  View All
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Merchant</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.slice(0, 5).map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div className="font-medium">{transaction.merchant}</div>
                        <div className="hidden text-sm text-muted-foreground md:inline">
                          {transaction.date}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {transaction.type === 'credit' ? '+' : '-'}Rs{' '}
                        {transaction.amount.toLocaleString('en-IN')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
         <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            <Suspense fallback={<Skeleton className="h-[200px] w-full" />}>
              <FraudAlert />
            </Suspense>
            <Suspense fallback={<Skeleton className="h-[200px] w-full" />}>
              <SpendingPrediction />
            </Suspense>
            <Suspense fallback={<Skeleton className="h-[200px] w-full" />}>
              <SavingsSuggestions />
            </Suspense>
         </div>
      </main>
  );
}
