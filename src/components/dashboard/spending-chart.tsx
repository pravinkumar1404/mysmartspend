"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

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

export function SpendingChart() {
  return (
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
         <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `₹${Number(value)/1000}k`} />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" formatter={(value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value))} />}
        />
        <Bar dataKey="spending" fill="var(--color-spending)" radius={8} />
      </BarChart>
    </ChartContainer>
  )
}
