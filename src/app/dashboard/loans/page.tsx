'use client';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
import { PlusCircle, HandCoins, Sparkles, CheckCircle, XCircle, Loader2, Calendar as CalendarIcon, Wallet, Landmark, Home, Car, User, CalendarClock, Bot, Lightbulb, MoreVertical, Edit, Trash2, Repeat } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { getLoanAdvice } from '@/ai/flows/loan-advisor-flow';
import { type LoanAdvisorOutput } from '@/ai/schemas/loan-advisor-schema';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { evaluateLoans, EvaluateLoansOutput } from '@/ai/flows/evaluate-loans-flow';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


const formatCurrency = (value: number) => {
    return `Rs ${new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
    }).format(value)}`;
};

const loanTypeIcons = {
    Home: <Home className="w-5 h-5" />,
    Car: <Car className="w-5 h-5" />,
    Personal: <User className="w-5 h-5" />,
    Education: <Landmark className="w-5 h-5" />,
};

function LoanCard({ loan, evaluation, onDelete, onEdit }: { loan: Loan, evaluation?: EvaluateLoansOutput['evaluations'][0], onDelete: (id: string) => void, onEdit: (loan: Loan) => void }) {
  const { toast } = useToast();
  const percentage = (loan.amountPaid / loan.totalAmount) * 100;
  const remaining = loan.totalAmount - loan.amountPaid;
  const yearsRemaining = loan.loanTermYears * (1 - (loan.amountPaid / loan.totalAmount));
  const monthlyInterestRate = loan.interestRate / 100 / 12;
  const numberOfPayments = loan.loanTermYears * 12;
  const monthlyPayment = (loan.totalAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) / (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);
  const totalPayment = monthlyPayment * numberOfPayments;
  const totalInterest = totalPayment - loan.totalAmount;

  const getEvaluationBadge = () => {
    if (!evaluation) return null;
    if (evaluation.classification === 'Good') {
        return <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">{evaluation.classification}</Badge>
    }
    if (evaluation.classification === 'Bad') {
        return <Badge variant="destructive">{evaluation.classification}</Badge>
    }
    return <Badge variant="outline">{evaluation.classification}</Badge>
  }

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>{loan.lender}</CardTitle>
                <CardDescription>{loan.type} Loan</CardDescription>
            </div>
            <div className="flex items-center">
                 <div className="text-right">
                    <div className="text-sm font-bold">{loan.interestRate.toFixed(2)}% p.a.</div>
                    <div className="text-xs text-muted-foreground">Interest Rate</div>
                 </div>
                 <AlertDialog>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <EditLoanDialog loan={loan} onEditLoan={onEdit}>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                            </EditLoanDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your {loan.type} loan from {loan.lender}.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(loan.id)} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Progress value={percentage} indicatorClassName={cn(percentage > 80 && 'bg-green-500')} />
        <div className="mt-2 text-sm text-muted-foreground">
          {formatCurrency(loan.amountPaid)} paid of {formatCurrency(loan.totalAmount)}
        </div>
      </CardContent>
      <CardContent className="text-sm space-y-1">
         <div className="flex justify-between">
            <div className="text-muted-foreground">Monthly Payment (EMI)</div>
            <div className="font-medium">{formatCurrency(monthlyPayment)}</div>
        </div>
        <div className="flex justify-between">
            <div className="text-muted-foreground">Amount Remaining</div>
            <div className="font-medium">{formatCurrency(remaining)}</div>
        </div>
         <div className="flex justify-between">
            <div className="text-muted-foreground">Next Payment</div>
            <div className="font-medium">{format(new Date(loan.nextDueDate), 'do MMMM yyyy')}</div>
        </div>
        <div className="flex justify-between">
            <div className="text-muted-foreground">Start Date</div>
            <div className="font-medium">{format(new Date(loan.startDate), 'do MMMM yyyy')}</div>
        </div>
        <div className="flex justify-between">
            <div className="text-muted-foreground">Term</div>
            <div className="font-medium">{loan.loanTermYears} years</div>
        </div>
         <div className="flex justify-between">
            <div className="text-muted-foreground">Remaining Term</div>
            <div className="font-medium">~{yearsRemaining.toFixed(1)} years</div>
        </div>
        <div className="flex justify-between">
            <div className="text-muted-foreground">Total Interest</div>
            <div className="font-medium">{formatCurrency(totalInterest)}</div>
        </div>
      </CardContent>
       {evaluation && (
        <CardFooter className="flex-col items-start gap-2 pt-4 border-t bg-accent/50 mt-auto">
            <div className="flex justify-between items-center w-full">
                <h4 className="text-sm font-semibold flex items-center gap-2"><Bot className="w-4 h-4" /> AI Evaluation</h4>
                {getEvaluationBadge()}
            </div>
            <p className="text-sm text-muted-foreground italic">"{evaluation.reasoning}"</p>
        </CardFooter>
      )}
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

function LoanForm({ onSave, loanToEdit, onComplete }: { onSave: (loan: Omit<Loan, 'id'>) => void, loanToEdit?: Loan, onComplete: () => void }) {
    const [lender, setLender] = useState(loanToEdit?.lender || '');
    const [type, setType] = useState<Loan['type'] | ''>(loanToEdit?.type || '');
    const [totalAmount, setTotalAmount] = useState(loanToEdit?.totalAmount.toString() || '');
    const [amountPaid, setAmountPaid] = useState(loanToEdit?.amountPaid.toString() || '');
    const [interestRate, setInterestRate] = useState(loanToEdit?.interestRate.toString() || '');
    const [loanTermYears, setLoanTermYears] = useState(loanToEdit?.loanTermYears.toString() || '');
    const [startDate, setStartDate] = useState<Date | undefined>(loanToEdit ? new Date(loanToEdit.startDate) : new Date());
    const [nextDueDate, setNextDueDate] = useState<Date | undefined>(loanToEdit ? new Date(loanToEdit.nextDueDate) : new Date());
    const { toast } = useToast();

    const handleSave = () => {
      if (!lender || !type || !totalAmount || !amountPaid || !interestRate || !nextDueDate || !loanTermYears || !startDate) {
        toast({
          variant: 'destructive',
          title: 'Missing Fields',
          description: 'Please fill out all the fields to add or update a loan.',
        });
        return;
      }
  
      onSave({
        lender,
        type: type as Loan['type'],
        totalAmount: parseFloat(totalAmount),
        amountPaid: parseFloat(amountPaid),
        interestRate: parseFloat(interestRate),
        loanTermYears: parseInt(loanTermYears),
        nextDueDate: format(nextDueDate, 'yyyy-MM-dd'),
        startDate: format(startDate, 'yyyy-MM-dd'),
      });
  
      onComplete();
    };
  
    return (
        <>
            <div className="grid gap-4 py-4">
                <div className="space-y-2">
                <Label htmlFor="lender">Lender</Label>
                <Input id="lender" value={lender} onChange={(e) => setLender(e.target.value)} placeholder="e.g., HDFC Bank" />
                </div>
                <div className="space-y-2">
                <Label htmlFor="type">Loan Type</Label>
                <Select onValueChange={(value) => setType(value as Loan['type'])} value={type}>
                    <SelectTrigger id="type">
                    <SelectValue placeholder="Select loan type" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value="Home">Home Loan</SelectItem>
                    <SelectItem value="Car">Car Loan</SelectItem>
                    <SelectItem value="Personal">Personal Loan</SelectItem>
                    <SelectItem value="Education">Education Loan</SelectItem>
                    </SelectContent>
                </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="total-amount">Total Amount</Label>
                        <Input id="total-amount" type="number" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="e.g., 500000" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount-paid">Amount Paid</Label>
                        <Input id="amount-paid" type="number" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} placeholder="e.g., 150000" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="interest-rate">Interest Rate (% p.a.)</Label>
                        <Input id="interest-rate" type="number" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} placeholder="e.g., 8.5" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="loan-term">Loan Term (years)</Label>
                        <Input id="loan-term" type="number" value={loanTermYears} onChange={(e) => setLoanTermYears(e.target.value)} placeholder="e.g., 20" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="start-date">Start Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                'w-full justify-start text-left font-normal',
                                !startDate && 'text-muted-foreground'
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {startDate ? format(startDate, 'PPP') : <span>Pick a date</span>}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="next-due-date">Next Due Date</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className={cn(
                            'w-full justify-start text-left font-normal',
                            !nextDueDate && 'text-muted-foreground'
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {nextDueDate ? format(nextDueDate, 'PPP') : <span>Pick a date</span>}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={nextDueDate} onSelect={setNextDueDate} initialFocus />
                        </PopoverContent>
                    </Popover>
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button onClick={handleSave}>{loanToEdit ? 'Save Changes' : 'Add Loan'}</Button>
            </DialogFooter>
        </>
    );
}


function AddLoanDialog({ onAddLoan }: { onAddLoan: (loan: Loan) => void }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
  
    const handleSave = (loanData: Omit<Loan, 'id'>) => {
        onAddLoan({
            id: `loan-${Date.now()}`,
            ...loanData
        });
        toast({
            title: 'Loan Added',
            description: `Your ${loanData.type} loan from ${loanData.lender} has been added.`,
        });
    }
  
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Loan
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Loan</DialogTitle>
            <DialogDescription>
              Enter the details of your loan to start tracking it.
            </DialogDescription>
          </DialogHeader>
          <LoanForm onSave={handleSave} onComplete={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    );
}

function EditLoanDialog({ children, loan, onEditLoan }: { children: React.ReactNode, loan: Loan, onEditLoan: (loan: Loan) => void }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();

    const handleSave = (loanData: Omit<Loan, 'id'>) => {
        onEditLoan({
            id: loan.id,
            ...loanData
        });
        toast({
            title: 'Loan Updated',
            description: `Your ${loanData.type} loan from ${loanData.lender} has been updated.`,
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Loan</DialogTitle>
                    <DialogDescription>
                        Update the details of your loan from {loan.lender}.
                    </DialogDescription>
                </DialogHeader>
                <LoanForm onSave={handleSave} loanToEdit={loan} onComplete={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}


function AILoanEvaluation({ loans }: { loans: Loan[] }) {
    const [evaluations, setEvaluations] = useState<EvaluateLoansOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    
    const handleEvaluateLoans = async () => {
        setIsLoading(true);
        setEvaluations(null);
        try {
            const result = await evaluateLoans({ loans });
            setEvaluations(result);
            toast({
                title: "Evaluation Complete",
                description: "AI has analyzed your existing loans."
            })
        } catch (error) {
            console.error("Failed to evaluate loans", error);
            toast({
                variant: 'destructive',
                title: 'Evaluation Failed',
                description: 'Could not get AI evaluation for your loans.',
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    return {
        evaluations,
        isLoading,
        triggerEvaluation: handleEvaluateLoans
    };
}


export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>(initialLoans);
  const { evaluations, isLoading: isEvaluating, triggerEvaluation } = AILoanEvaluation({ loans });
  const { toast } = useToast();


  const handleAddLoan = (newLoan: Loan) => {
    setLoans((prev) => [newLoan, ...prev].sort((a,b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime()));
  }

  const handleEditLoan = (updatedLoan: Loan) => {
    setLoans((prev) => prev.map(l => l.id === updatedLoan.id ? updatedLoan : l));
  }

  const handleDeleteLoan = (id: string) => {
    const loanToDelete = loans.find(l => l.id === id);
    setLoans(loans.filter(l => l.id !== id));
    toast({
        title: "Loan Deleted",
        description: `The loan from ${loanToDelete?.lender} has been removed.`
    });
  }

  const totalLoanAmount = loans.reduce((acc, loan) => acc + loan.totalAmount, 0);
  const totalAmountPaid = loans.reduce((acc, loan) => acc + loan.amountPaid, 0);
  const totalRemaining = totalLoanAmount - totalAmountPaid;

  const consolidatedEMI = loans.reduce((acc, loan) => {
    const monthlyInterestRate = loan.interestRate / 100 / 12;
    const numberOfPayments = loan.loanTermYears * 12;
    if (monthlyInterestRate > 0) {
        const emi = (loan.totalAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) / (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);
        return acc + emi;
    }
    // For zero interest loans, EMI is just principal / term
    return acc + (loan.totalAmount / numberOfPayments);
  }, 0);

  const groupedLoans = loans.reduce((acc, loan) => {
    if (!acc[loan.type]) {
      acc[loan.type] = [];
    }
    acc[loan.type].push(loan);
    return acc;
  }, {} as Record<Loan['type'], Loan[]>);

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
        <AddLoanDialog onAddLoan={handleAddLoan} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Loan Amount</CardTitle>
                <Landmark className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalLoanAmount)}</div>
                <p className="text-xs text-muted-foreground">Across {loans.length} loans</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalAmountPaid)}</div>
                <p className="text-xs text-muted-foreground">{totalLoanAmount > 0 ? ((totalAmountPaid/totalLoanAmount) * 100).toFixed(1) : 0}% paid off</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Remaining</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalRemaining)}</div>
                <p className="text-xs text-muted-foreground">Remaining principal</p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Consolidated Monthly EMI</CardTitle>
                <Repeat className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(consolidatedEMI)}</div>
                <p className="text-xs text-muted-foreground">Total monthly payment</p>
            </CardContent>
        </Card>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <AiLoanAdvisor />
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                    <Bot className="w-6 h-6" />
                    AI Loan Portfolio Review
                </CardTitle>
                <CardDescription>
                   Let our AI analyze your existing loans to identify opportunities for improvement, like refinancing.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex items-center justify-center">
                 <p className="text-sm text-center text-muted-foreground">
                    {isEvaluating ? 'Analyzing your loans...' : (evaluations ? 'Analysis complete! See insights on your loan cards and advice below.' : 'Click below to get an AI-powered review of your loans.')}
                </p>
            </CardContent>
            <CardFooter>
                 <Button onClick={triggerEvaluation} disabled={isEvaluating}>
                    {isEvaluating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Evaluate My Loans
                </Button>
            </CardFooter>
        </Card>
      </div>

      {evaluations?.prepaymentAdvice && (
        <Card className="bg-amber-50 border-amber-200">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-900">
                    <Lightbulb className="w-5 h-5 text-amber-500"/>
                    AI Prepayment Opportunity
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-amber-800">{evaluations.prepaymentAdvice}</p>
            </CardContent>
        </Card>
      )}


      <div className="space-y-8">
        {Object.entries(groupedLoans).map(([type, loansOfType]) => (
            <div key={type}>
                <h2 className="text-2xl font-headline font-semibold mb-4 flex items-center gap-2">
                    {loanTypeIcons[type as Loan['type']]}
                    {type} Loans
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {loansOfType.map((loan) => {
                        const evaluation = evaluations?.evaluations.find(e => e.loanId === loan.id);
                        return <LoanCard key={loan.id} loan={loan} evaluation={evaluation} onDelete={handleDeleteLoan} onEdit={handleEditLoan} />
                    })}
                </div>
            </div>
        ))}
      </div>

    </div>
  );
}
