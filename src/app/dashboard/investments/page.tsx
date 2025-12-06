'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { investments } from '@/lib/data';
import { Investment } from '@/lib/types';
import { Briefcase, PlusCircle, ArrowUp, ArrowDown } from 'lucide-react';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(value);
};

function InvestmentTable({ title, data }: { title: string, data: Investment[] }) {
  const totalInvestment = data.reduce((acc, inv) => acc + inv.purchasePrice * inv.quantity, 0);
  const currentValue = data.reduce((acc, inv) => acc + inv.currentPrice * inv.quantity, 0);
  const overallGainLoss = currentValue - totalInvestment;
  const overallGainLossPercent = totalInvestment > 0 ? (overallGainLoss / totalInvestment) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <p>Total Investment: {formatCurrency(totalInvestment)}</p>
          <p>Current Value: {formatCurrency(currentValue)}</p>
          <div className={`flex items-center font-semibold ${overallGainLoss >= 0 ? 'text-green-600' : 'text-destructive'}`}>
            {overallGainLoss >= 0 ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
            {formatCurrency(Math.abs(overallGainLoss))} ({overallGainLossPercent.toFixed(2)}%)
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Avg. Price</TableHead>
              <TableHead>Current Price</TableHead>
              <TableHead>Invested</TableHead>
              <TableHead>Current Value</TableHead>
              <TableHead className="text-right">P&L</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((investment) => {
              const investedValue = investment.purchasePrice * investment.quantity;
              const currentValue = investment.currentPrice * investment.quantity;
              const pnl = currentValue - investedValue;
              const pnlPercent = (pnl / investedValue) * 100;
              const isProfit = pnl >= 0;

              return (
                <TableRow key={investment.id}>
                  <TableCell className="font-medium">{investment.name}</TableCell>
                  <TableCell>{investment.quantity.toLocaleString('en-IN')}</TableCell>
                  <TableCell>{formatCurrency(investment.purchasePrice)}</TableCell>
                  <TableCell>{formatCurrency(investment.currentPrice)}</TableCell>
                  <TableCell>{formatCurrency(investedValue)}</TableCell>
                  <TableCell>{formatCurrency(currentValue)}</TableCell>
                  <TableCell className={`text-right font-semibold ${isProfit ? 'text-green-600' : 'text-destructive'}`}>
                    {formatCurrency(pnl)} ({pnlPercent.toFixed(2)}%)
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}


export default function InvestmentsPage() {
  const equityInvestments = investments.filter(inv => inv.type === 'Equity');
  const mfInvestments = investments.filter(inv => inv.type === 'Mutual Fund');

  const totalInvestment = investments.reduce((acc, inv) => acc + inv.purchasePrice * inv.quantity, 0);
  const totalCurrentValue = investments.reduce((acc, inv) => acc + inv.currentPrice * inv.quantity, 0);
  const totalPnl = totalCurrentValue - totalInvestment;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-2">
            <Briefcase className="w-8 h-8" />
            Investment Portfolio
          </h1>
          <p className="text-muted-foreground">
            Track your equity and mutual fund investments.
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Investment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Investment</CardTitle>
            <CardDescription>The total amount you have invested.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalInvestment)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Current Value</CardTitle>
            <CardDescription>The current market value of your portfolio.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalCurrentValue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Overall P&L</CardTitle>
            <CardDescription>Your total profit or loss.</CardDescription>
          </CardHeader>
          <CardContent>
             <p className={`text-2xl font-bold ${totalPnl >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {formatCurrency(totalPnl)}
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-8">
        <InvestmentTable title="Equity" data={equityInvestments} />
        <InvestmentTable title="Mutual Funds" data={mfInvestments} />
      </div>

    </div>
  );
}
