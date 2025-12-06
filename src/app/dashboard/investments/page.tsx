
'use client';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { investments as initialInvestments } from '@/lib/data';
import { Investment } from '@/lib/types';
import { Briefcase, PlusCircle, ArrowUp, ArrowDown, Newspaper, Sparkles, Loader2, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { analyzeInvestmentNews, InvestmentNewsOutput } from '@/ai/flows/investment-news-flow';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const formatCurrency = (value: number) => {
  return `Rs ${new Intl.NumberFormat('en-IN').format(value)}`;
};

function InvestmentTable({ title, data, onDelete }: { title: string, data: Investment[], onDelete: (id: string) => void }) {
  const { toast } = useToast();
  const totalInvestment = data.reduce((acc, inv) => acc + inv.purchasePrice * inv.quantity, 0);
  const currentValue = data.reduce((acc, inv) => acc + inv.currentPrice * inv.quantity, 0);
  const overallGainLoss = currentValue - totalInvestment;
  const overallGainLossPercent = totalInvestment > 0 ? (overallGainLoss / totalInvestment) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <div className="flex justify-between items-center text-sm text-muted-foreground flex-wrap gap-2">
          <span>Total Investment: {formatCurrency(totalInvestment)}</span>
          <span>Current Value: {formatCurrency(currentValue)}</span>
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
              <TableHead>P&L</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((investment) => {
              const investedValue = investment.purchasePrice * investment.quantity;
              const currentValue = investment.currentPrice * investment.quantity;
              const pnl = currentValue - investedValue;
              const pnlPercent = investedValue > 0 ? (pnl / investedValue) * 100 : 0;
              const isProfit = pnl >= 0;

              return (
                <TableRow key={investment.id}>
                  <TableCell className="font-medium">{investment.name}</TableCell>
                  <TableCell>{investment.quantity.toLocaleString('en-IN')}</TableCell>
                  <TableCell>{formatCurrency(investment.purchasePrice)}</TableCell>
                  <TableCell>{formatCurrency(investment.currentPrice)}</TableCell>
                  <TableCell>{formatCurrency(investedValue)}</TableCell>
                  <TableCell>{formatCurrency(currentValue)}</TableCell>
                  <TableCell className={`font-semibold ${isProfit ? 'text-green-600' : 'text-destructive'}`}>
                    {formatCurrency(pnl)} ({pnlPercent.toFixed(2)}%)
                  </TableCell>
                  <TableCell className="text-right">
                    <AlertDialog>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => toast({ title: "Coming Soon!", description: "Editing will be available soon."})}>
                                    <Edit className="mr-2 h-4 w-4"/>
                                    Edit
                                </DropdownMenuItem>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem className="text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4"/>
                                        Delete
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                            </DropdownMenuContent>
                        </DropdownMenu>
                         <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete your investment in {investment.name}.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete(investment.id)} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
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

function InvestmentNewsAI({ investments }: { investments: Investment[] }) {
    const [news, setNews] = useState<InvestmentNewsOutput['insights']>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    const handleFetchNews = async () => {
        setIsLoading(true);
        try {
            const result = await analyzeInvestmentNews({ investments });
            setNews(result.insights);
        } catch (error) {
            console.error("Failed to fetch investment news:", error);
            // Optionally, set an error state to show in UI
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2"><Newspaper className="w-6 h-6 text-primary" /> AI News Analysis</CardTitle>
                        <CardDescription>AI-powered news and analysis for your portfolio.</CardDescription>
                    </div>
                    <Button onClick={handleFetchNews} disabled={isLoading || investments.length === 0} size="sm">
                        {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Sparkles className="mr-2 h-4 w-4" />
                        )}
                        Analyze My Portfolio
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex justify-center items-center h-24">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : investments.length === 0 ? (
                     <div className="text-center text-muted-foreground py-8">
                        Add an investment to get started with AI analysis.
                    </div>
                ) : news.length > 0 ? (
                    <div className="space-y-4">
                        {news.map((item, index) => (
                            <div key={index} className="p-3 rounded-lg bg-accent/50">
                               <p className="font-semibold text-primary">{item.investmentName}</p>
                               <p className="text-sm">{item.newsSummary}</p>
                               <p className="text-xs text-muted-foreground mt-1 italic">Potential Impact: {item.potentialImpact}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-muted-foreground py-8">
                        Click "Analyze My Portfolio" to get the latest news and AI-driven insights for your investments.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}


export default function InvestmentsPage() {
  const [investments, setInvestments] = useState(initialInvestments);
  const { toast } = useToast();

  const equityInvestments = investments.filter(inv => inv.type === 'Equity' || inv.type === 'ESOP/RSU');
  const mfInvestments = investments.filter(inv => inv.type === 'Mutual Fund');
  const fixedIncomeInvestments = investments.filter(inv => ['PF', 'PPF', 'Bonds', 'EPF', 'Fixed Deposit'].includes(inv.type));
  const realEstateInvestments = investments.filter(inv => inv.type === 'Land' || inv.type === 'Real Estate');

  const totalInvestment = investments.reduce((acc, inv) => acc + inv.purchasePrice * inv.quantity, 0);
  const totalCurrentValue = investments.reduce((acc, inv) => acc + inv.currentPrice * inv.quantity, 0);
  const totalPnl = totalCurrentValue - totalInvestment;
  
  const handleDeleteInvestment = (id: string) => {
    const investmentToDelete = investments.find(inv => inv.id === id);
    setInvestments(investments.filter(inv => inv.id !== id));
    toast({
        title: "Investment Deleted",
        description: `Your investment in ${investmentToDelete?.name} has been removed.`,
    });
  }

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
        <Button onClick={() => toast({title: "Coming Soon!", description: "Adding investments will be available soon."})}>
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
        <InvestmentNewsAI investments={investments} />
        {equityInvestments.length > 0 && <InvestmentTable title="Equity & Stocks" data={equityInvestments} onDelete={handleDeleteInvestment} />}
        {mfInvestments.length > 0 && <InvestmentTable title="Mutual Funds" data={mfInvestments} onDelete={handleDeleteInvestment} />}
        {fixedIncomeInvestments.length > 0 && <InvestmentTable title="Fixed Income & Other" data={fixedIncomeInvestments} onDelete={handleDeleteInvestment} />}
        {realEstateInvestments.length > 0 && <InvestmentTable title="Real Estate" data={realEstateInvestments} onDelete={handleDeleteInvestment} />}
      </div>

    </div>
  );
}
