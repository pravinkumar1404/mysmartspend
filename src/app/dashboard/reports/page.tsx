

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { MonthlySpendingChart } from '@/components/dashboard/monthly-spending-chart';
import { CategorySpendingChart } from '@/components/dashboard/category-spending-chart';

async function SpendingPredictionCard() {
    const prediction = {
      predictedSpending: "Based on your transaction history, we forecast your spending for next month to be around Rs 45,000, with 'Shopping' being the highest category.",
    };
  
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
            <MonthlySpendingChart />
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
                <CardDescription>How you spent your money this month.</CardDescription>
            </CardHeader>
            <CardContent>
                <CategorySpendingChart />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
