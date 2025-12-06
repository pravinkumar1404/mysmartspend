import { Suspense } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  CircleDollarSign,
  CreditCard,
  IndianRupee,
  Sparkles,
  Users,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { transactions } from '@/lib/data';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { predictFutureSpending } from '@/ai/flows/predict-future-spending';
import { getPersonalizedSavingsSuggestions } from '@/ai/flows/personalized-savings-suggestions';
import { detectFraudAndAlert } from '@/ai/flows/fraud-detection-and-alerting';
import { userFinancialData } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

const chartData = [
  { month: 'Jan', spending: 18600 },
  { month: 'Feb', spending: 30500 },
  { month: 'Mar', spending: 23700 },
  { month: 'Apr', spending: 27800 },
  { month: 'May', spending: 18900 },
  { month: 'Jun', spending: 23900 },
];

const chartConfig = {
  spending: {
    label: 'Spending',
    color: 'hsl(var(--primary))',
  },
};

async function SpendingPrediction() {
  const prediction = await predictFutureSpending({
    transactionHistory: JSON.stringify(userFinancialData.transactionHistory.slice(0,5)),
  });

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

async function SavingsSuggestions() {
  const suggestions = await getPersonalizedSavingsSuggestions({
    userFinancialData,
  });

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
                Potential Savings: ₹{s.potentialSavings.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

async function FraudAlert() {
  const potentialFraud = await detectFraudAndAlert({
    transaction: {
      amount: 15000,
      merchant: 'Unknown Vendor',
      date: new Date().toISOString(),
      accountNumber: 'XXXX1234',
      category: 'Shopping',
    },
    userSpendingHabits:
      'User typically spends on food and transport, amounts usually under 2000 INR.',
  });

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
  const totalSpending = transactions
    .filter((t) => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions
    .filter((t) => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Income</CardTitle>
              <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalIncome.toLocaleString('en-IN')}</div>
              <p className="text-xs text-muted-foreground">+20.1% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spending</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalSpending.toLocaleString('en-IN')}</div>
              <p className="text-xs text-muted-foreground">+10.5% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Transactions</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+12</div>
              <p className="text-xs text-muted-foreground">in the last 24 hours</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">15%</div>
              <p className="text-xs text-muted-foreground">+2% from last month</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Spending Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart accessibilityLayer data={chartData}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                   <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar dataKey="spending" fill="var(--color-spending)" radius={8} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  You have made 12 transactions this month.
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
                        {transaction.type === 'credit' ? '+' : '-'}₹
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
    </div>
  );
}
