'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  PlusCircle,
  IndianRupee,
  Calendar,
  Loader2,
  Wand2,
} from 'lucide-react';
import { transactions, userFinancialData } from '@/lib/data';
import {
  predictFutureSpending,
  PredictFutureSpendingOutput,
} from '@/ai/flows/predict-future-spending';

const futureExpenses = [
  { id: 'fe1', name: 'Rent', amount: 25000, dueDate: '2024-08-01' },
  { id: 'fe2', name: 'Netflix', amount: 499, dueDate: '2024-08-05' },
  { id: 'fe3', name: 'Phone Bill', amount: 799, dueDate: '2024-08-10' },
  { id: 'fe4', name: 'Gym Membership', amount: 1500, dueDate: '2024-08-12' },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(value);
};

export default function ExpensesPage() {
  const [prediction, setPrediction] =
    React.useState<PredictFutureSpendingOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handlePredictSpending = async () => {
    setIsLoading(true);
    try {
      const result = await predictFutureSpending({
        transactionHistory: JSON.stringify(userFinancialData.transactionHistory),
      });
      setPrediction(result);
    } catch (error) {
      console.error('Failed to predict spending:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentMonthExpenses = transactions
    .filter((t) => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const upcomingMonthExpenses = futureExpenses.reduce(
    (sum, t) => sum + t.amount,
    0
  );

  const totalProjected = currentMonthExpenses + upcomingMonthExpenses;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold flex items-center gap-2">
          <IndianRupee className="w-8 h-8" />
          Expense Hub
        </h1>
        <p className="text-muted-foreground">
          Track and forecast your monthly spending.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Spent This Month</CardTitle>
            <CardDescription>Total amount spent so far.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(currentMonthExpenses)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming This Month</CardTitle>
            <CardDescription>
              Fixed and recurring expenses to be paid.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(upcomingMonthExpenses)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-primary/10 border-primary">
          <CardHeader>
            <CardTitle>Total Projected Spending</CardTitle>
            <CardDescription>
              Your estimated total spending for this month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(totalProjected)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Recurring & Future Expenses
          </CardTitle>
          <CardDescription>
            Plan for your fixed monthly bills and payments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Expense Name</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {futureExpenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">{expense.name}</TableCell>
                  <TableCell>{expense.dueDate}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(expense.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
          <Button variant="outline">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Future Expense
          </Button>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>AI Spending Forecast</CardTitle>
          <CardDescription>
            Get an AI-powered prediction of your discretionary spending for the next 30 days based on your history.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Analyzing your spending patterns...</span>
            </div>
          ) : prediction ? (
            <p className="text-primary font-medium">{prediction.predictedSpending}</p>
          ) : (
            <p className="text-muted-foreground">Click the button to generate your forecast.</p>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handlePredictSpending} disabled={isLoading}>
            <Wand2 className="mr-2 h-4 w-4" />
            {isLoading ? 'Forecasting...' : 'Generate Forecast'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
