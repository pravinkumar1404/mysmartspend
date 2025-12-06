import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart, Pie, PieChart, Cell } from 'recharts';
import { predictFutureSpending } from '@/ai/flows/predict-future-spending';
import { userFinancialData } from '@/lib/data';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const monthlySpendingData = [
  { month: 'January', spending: 42000 },
  { month: 'February', spending: 45000 },
  { month: 'March', spending: 48000 },
  { month: 'April', spending: 43000 },
  { month: 'May', spending: 51000 },
  { month: 'June', spending: 49000 },
];

const categorySpendingData = [
    { name: 'Food', value: 400 },
    { name: 'Shopping', value: 300 },
    { name: 'Transport', value: 300 },
    { name: 'Entertainment', value: 200 },
];

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

const monthlyChartConfig = {
  spending: { label: 'Spending', color: 'hsl(var(--primary))' },
};

async function SpendingPredictionCard() {
    const prediction = await predictFutureSpending({
      transactionHistory: JSON.stringify(userFinancialData.transactionHistory),
    });
  
    return (
      <Card>
        <CardHeader>
          <CardTitle>Next 30-Day Spending Forecast</CardTitle>
          <CardDescription>Using your recent transaction history, our AI predicts your upcoming expenses.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-medium">{prediction.predictedSpending}</p>
        </CardContent>
      </Card>
    );
  }

export default function ReportsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold">Reports & Analytics</h1>
        <p className="text-muted-foreground">Deep dive into your spending habits.</p>
      </div>

      <div className="grid gap-8">
        <Suspense fallback={<Skeleton className="h-48" />}>
            <SpendingPredictionCard />
        </Suspense>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Spending Trend</CardTitle>
            <CardDescription>Your spending over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={monthlyChartConfig} className="h-[350px] w-full">
              <LineChart accessibilityLayer data={monthlySpendingData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `₹${Number(value) / 1000}k`} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                <Line type="monotone" dataKey="spending" stroke="var(--color-spending)" strokeWidth={3} dot={{r: 5, fill: 'var(--color-spending)'}} activeDot={{r: 7}} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
                <CardDescription>How you spent your money this month.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={{}} className="h-[350px] w-full">
                    <PieChart>
                        <Pie data={categorySpendingData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label>
                            {categorySpendingData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value))} />} />
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
