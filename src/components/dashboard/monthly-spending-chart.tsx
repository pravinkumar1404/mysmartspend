'use client';

import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { CartesianGrid, XAxis, YAxis, Line, LineChart } from 'recharts';

const monthlySpendingData = [
  { month: 'January', spending: 42000 },
  { month: 'February', spending: 45000 },
  { month: 'March', spending: 48000 },
  { month: 'April', spending: 43000 },
  { month: 'May', spending: 51000 },
  { month: 'June', spending: 49000 },
];

const monthlyChartConfig = {
  spending: { label: 'Spending', color: 'hsl(var(--primary))' },
};

export function MonthlySpendingChart() {
    return (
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
            <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `Rs ${Number(value) / 1000}k`} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
            <Line type="monotone" dataKey="spending" stroke="var(--color-spending)" strokeWidth={3} dot={{r: 5, fill: 'var(--color-spending)'}} activeDot={{r: 7}} />
            </LineChart>
        </ChartContainer>
    );
}
