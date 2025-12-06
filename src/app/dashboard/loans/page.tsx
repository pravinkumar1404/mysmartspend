'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { loans as initialLoans } from '@/lib/data';
import { Loan } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PlusCircle, HandCoins, Sparkles, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { getLoanAdvice } from '@/ai/flows/loan-advisor-flow';
import { type LoanAdvisorOutput } from '@/ai/schemas/loan-advisor-schema';
import { useToast } from '@/hooks/use-toast';

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
};

function LoanCard({ loan }: { loan: Loan }) {
  const percentage = (loan.amountPaid / loan.totalAmount) * 100;
  const remaining = loan.totalAmount - loan.amountPaid;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>{loan.lender}</CardTitle>
                <CardDescription>{loan.type} Loan</CardDescription>
            </div>
            <div className="text-right">
                 <div className="text-sm font-bold">{loan.interestRate.toFixed(2)}% p.a.</div>
                 <div className="text-xs text-muted-foreground">Interest Rate</div>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Progress value={percentage} indicatorClassName={cn(percentage > 80 && 'bg-green-500')} />
        <div className="mt-2 text-sm text-muted-foreground">
          {formatCurrency(loan.amountPaid)} paid of {formatCurrency(loan.totalAmount)}
        </div>
      </CardContent>
      <CardContent>
        <div className="flex justify-between text-sm">
            <div className="text-muted-foreground">Amount Remaining</div>
            <div className="font-medium">{formatCurrency(remaining)}</div>
        </div>
         <div className="flex justify-between text-sm mt-1">
            <div className="text-muted-foreground">Next Payment</div>
            <div className="font-medium">{format(new Date(loan.nextDueDate), 'do MMMM yyyy')}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function AiLoanAdvisor() {
    const [open, setOpen] = useState(false);
    const [purpose, setPurpose] = useState('');
    const [amount, setAmount] = useState('');
    const [income, setIncome] = useState('');
    const [creditScore, setCreditScore] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<LoanAdvisorOutput | null>(null);
    const { toast } = useToast();
    
    const handleGetAdvice = async () => {
        if (!purpose || !amount || !income || !creditScore) {
            toast({
                variant: 'destructive',
                title: 'Missing Fields',
                description: 'Please fill out all the fields for the AI to provide advice.',
            });
            return;
        }

        setIsLoading(true);
        setResults(null);

        try {
            const advice = await getLoanAdvice({
                purpose,
                amount: Number(amount),
                monthlyIncome: Number(income),
                creditScore: Number(creditScore)
            });
            setResults(advice);
        } catch (error) {
            console.error(error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not get AI advice. Please try again.',
            });
        } finally {
            setIsLoading(false);
        }
    }


    return (
         <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Card className="cursor-pointer hover:border-primary transition-colors">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-primary">
                            <Sparkles className="w-6 h-6" />
                            AI Loan Advisor
                        </CardTitle>
                        <CardDescription>
                            Need a new loan? Get personalized suggestions from our AI on which loan types might be best for your needs.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </DialogTrigger>
            <DialogContent className="sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>AI Loan Advisor</DialogTitle>
                    <DialogDescription>
                        Fill in your details below to get personalized loan suggestions from our AI.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="grid md:grid-cols-2 gap-8 py-4">
                    <div className="space-y-4">
                        <h3 className="font-semibold">Your Loan Requirements</h3>
                        <div className="space-y-2">
                            <Label htmlFor="purpose">What is the loan for?</Label>
                            <Input id="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g., Home renovation, buying a car" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="amount">How much do you need? (INR)</Label>
                            <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g., 500000" />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="income">Your approximate monthly income (INR)</Label>
                            <Input id="income" type="number" value={income} onChange={(e) => setIncome(e.target.value)} placeholder="e.g., 75000" />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="credit-score">Your approximate credit score</Label>
                            <Input id="credit-score" type="number" value={creditScore} onChange={(e) => setCreditScore(e.target.value)} placeholder="e.g., 750" />
                        </div>
                        <Button onClick={handleGetAdvice} disabled={isLoading}>
                           {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Get AI Advice
                        </Button>
                    </div>

                    <div className="space-y-4">
                         <h3 className="font-semibold">AI Recommendations</h3>
                         {isLoading && (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                         )}
                         {results && (
                            <div className="space-y-4">
                                {results.suggestions.map((suggestion, index) => (
                                    <Card key={index} className="bg-accent/50">
                                        <CardHeader>
                                            <CardTitle className="text-lg text-primary">{suggestion.loanType}</CardTitle>
                                            <CardDescription>{suggestion.description}</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3 text-sm">
                                            <div>
                                                <h4 className="font-semibold mb-1">Why it might be suitable:</h4>
                                                <p className="text-muted-foreground">{suggestion.suitability}</p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <h4 className="font-semibold mb-2 flex items-center gap-1"><CheckCircle className="w-4 h-4 text-green-500" /> Pros</h4>
                                                    <ul className="list-disc pl-5 space-y-1">
                                                        {suggestion.pros.map((pro, i) => <li key={i}>{pro}</li>)}
                                                    </ul>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold mb-2 flex items-center gap-1"><XCircle className="w-4 h-4 text-destructive" /> Cons</h4>
                                                    <ul className="list-disc pl-5 space-y-1">
                                                        {suggestion.cons.map((con, i) => <li key={i}>{con}</li>)}
                                                    </ul>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                         )}
                         {!isLoading && !results && (
                            <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                                <p>Your personalized loan recommendations will appear here.</p>
                            </div>
                         )}
                    </div>
                </div>

            </DialogContent>
        </Dialog>
    )
}

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>(initialLoans);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-2">
            <HandCoins className="w-8 h-8" />
            Loan Management
          </h1>
          <p className="text-muted-foreground">
            Track your loans and get AI-powered advice.
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Loan
        </Button>
      </div>
      
        <AiLoanAdvisor />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loans.map((loan) => (
          <LoanCard key={loan.id} loan={loan} />
        ))}
      </div>

    </div>
  );
}
