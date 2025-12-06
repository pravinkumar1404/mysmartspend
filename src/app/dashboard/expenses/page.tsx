'use client';

import * as React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import {
  AlertTriangle,
  Calendar,
  Calendar as CalendarIcon,
  Edit,
  IndianRupee,
  Lightbulb,
  Loader2,
  PlusCircle,
  Trash2,
  Wand2,
} from 'lucide-react';

import { predictFutureSpending, type PredictFutureSpendingOutput } from '@/ai/flows/predict-future-spending';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { transactions, userFinancialData } from '@/lib/data';
import { cn } from '@/lib/utils';
import { format, subMonths } from 'date-fns';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const initialFutureExpenses = [
  { id: 'fe1', name: 'Rent', amount: 25000, dueDate: '2024-08-01' },
  { id: 'fe2', name: 'Netflix', amount: 499, dueDate: '2024-08-05' },
  { id: 'fe3', name: 'Phone Bill', amount: 799, dueDate: '2024-08-10' },
  { id: 'fe4', name: 'Gym Membership', amount: 1500, dueDate: '2024-08-12' },
];

type FutureExpense = typeof initialFutureExpenses[0];

const formatCurrency = (value: number) => {
  return `Rs ${new Intl.NumberFormat('en-IN').format(value)}`;
};

function FutureExpenseForm({ onSave, expenseToEdit, onComplete }: { onSave: (expense: FutureExpense) => void, expenseToEdit?: FutureExpense | null, onComplete: () => void }) {
    const [name, setName] = React.useState("");
    const [amount, setAmount] = React.useState("");
    const [date, setDate] = React.useState<Date | undefined>(new Date());
    const { toast } = useToast();

    React.useEffect(() => {
        if (expenseToEdit) {
            setName(expenseToEdit.name);
            setAmount(expenseToEdit.amount.toString());
            setDate(new Date(expenseToEdit.dueDate));
        } else {
            setName("");
            setAmount("");
            setDate(new Date());
        }
    }, [expenseToEdit]);

    const handleSave = () => {
        if (name && amount && date) {
            onSave({
                id: expenseToEdit ? expenseToEdit.id : `fe-${Date.now()}`,
                name,
                amount: parseFloat(amount),
                dueDate: format(date, 'yyyy-MM-dd'),
            });
            onComplete();
            toast({
                title: expenseToEdit ? "Expense Updated" : "Expense Added",
                description: `${name} has been successfully ${expenseToEdit ? 'updated' : 'added'}.`
            })
        } else {
            toast({
                variant: "destructive",
                title: "Missing Fields",
                description: "Please fill out all the fields.",
            });
        }
    };

    return (
        <>
             <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                        Name
                    </Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" placeholder="e.g. Rent" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="amount" className="text-right">
                        Amount (INR)
                    </Label>
                    <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="col-span-3" placeholder="e.g. 25000" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">
                        Due Date
                    </Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full justify-start text-left font-normal col-span-3",
                                    !date && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>
            <DialogFooter>
                <Button onClick={handleSave}>{expenseToEdit ? 'Save Changes' : 'Add Expense'}</Button>
            </DialogFooter>
        </>
    )
}

function AddFutureExpenseDialog({ onAddExpense }: { onAddExpense: (expense: FutureExpense) => void }) {
    const [open, setOpen] = React.useState(false);
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Future Expense
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add Future Expense</DialogTitle>
                    <DialogDescription>
                        Add a recurring or one-time upcoming expense.
                    </DialogDescription>
                </DialogHeader>
                <FutureExpenseForm onSave={onAddExpense} onComplete={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}

function EditFutureExpenseDialog({ onEditExpense, expense }: { onEditExpense: (expense: FutureExpense) => void, expense: FutureExpense }) {
    const [open, setOpen] = React.useState(false);
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <Edit className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Future Expense</DialogTitle>
                    <DialogDescription>
                        Update the details of this upcoming expense.
                    </DialogDescription>
                </DialogHeader>
                <FutureExpenseForm onSave={onEditExpense} expenseToEdit={expense} onComplete={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}


export default function ExpensesPage() {
  const [prediction, setPrediction] =
    React.useState<PredictFutureSpendingOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [futureExpenses, setFutureExpenses] = React.useState(initialFutureExpenses);
  const [spendingLimit, setSpendingLimit] = React.useState(50000);
  const { toast } = useToast();

  const handleAddFutureExpense = (newExpense: FutureExpense) => {
    setFutureExpenses((prev) => [...prev, newExpense].sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
  }

  const handleEditFutureExpense = (updatedExpense: FutureExpense) => {
    setFutureExpenses((prev) => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e).sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
  }

  const handleDeleteFutureExpense = (expenseId: string) => {
    setFutureExpenses((prev) => prev.filter(e => e.id !== expenseId));
    toast({
        title: "Expense Deleted",
        description: "The future expense has been removed."
    })
  }

  const pastMonthsExpenses = [
      { month: format(subMonths(new Date(), 1), 'MMMM'), amount: 42500 },
      { month: format(subMonths(new Date(), 2), 'MMMM'), amount: 38200 },
      { month: format(subMonths(new Date(), 3), 'MMMM'), amount: 41800 },
  ];

  const currentMonthExpenses = transactions
    .filter((t) => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const upcomingMonthExpenses = futureExpenses.reduce(
    (sum, t) => sum + t.amount,
    0
  );

  const totalProjected = currentMonthExpenses + upcomingMonthExpenses;
  const isOverLimit = totalProjected > spendingLimit;
  
  const handlePredictSpending = async () => {
    setIsLoading(true);
    setPrediction(null);
    try {
      const result = await predictFutureSpending({
        transactionHistory: JSON.stringify(userFinancialData.transactionHistory),
        spendingLimit: spendingLimit,
        totalProjectedSpending: totalProjected,
      });
      setPrediction(result);
    } catch (error) {
      console.error('Failed to predict spending:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const chartConfig = {
    amount: {
      label: 'Amount',
      color: 'hsl(var(--primary))',
    },
  };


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

      {isOverLimit && (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Spending Alert!</AlertTitle>
          <AlertDescription>
            Your projected spending of {formatCurrency(totalProjected)} is over your set limit of {formatCurrency(spendingLimit)}.
          </AlertDescription>
        </Alert>
      )}


      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
         {pastMonthsExpenses.map(expense => (
          <Card key={expense.month}>
            <CardHeader>
              <CardTitle>{expense.month} Spending</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {formatCurrency(expense.amount)}
              </p>
            </CardContent>
          </Card>
         ))}
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Spending Limit</CardTitle>
             <CardDescription>Set your budget for the current month.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="relative">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-2xl font-bold text-muted-foreground">Rs</span>
                <Input
                    type="number"
                    value={spendingLimit}
                    onChange={(e) => setSpendingLimit(Number(e.target.value))}
                    className="text-2xl font-bold p-0 pl-8 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-auto"
                />
            </div>
          </CardContent>
        </Card>
        <Card className={cn(isOverLimit ? 'bg-destructive/10 border-destructive' : 'bg-primary/10 border-primary')}>
          <CardHeader>
            <CardTitle>Total Projected (Current Month)</CardTitle>
            <CardDescription>Current spending + upcoming bills</CardDescription>
          </CardHeader>
          <CardContent>
            <p className={cn("text-2xl font-bold", isOverLimit ? 'text-destructive' : 'text-primary')}>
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
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {futureExpenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">{expense.name}</TableCell>
                  <TableCell>{format(new Date(expense.dueDate), 'do MMMM, yyyy')}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(expense.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <EditFutureExpenseDialog expense={expense} onEditExpense={handleEditFutureExpense} />
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0 text-destructive hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the future expense "{expense.name}".
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteFutureExpense(expense.id)} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
          <AddFutureExpenseDialog onAddExpense={handleAddFutureExpense} />
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>AI Spending Forecast (Next 30 Days)</CardTitle>
          <CardDescription>
            An AI-powered prediction of your discretionary spending.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex h-[350px] items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Analyzing your spending patterns...</span>
            </div>
          ) : prediction ? (
            <div className="space-y-4">
              <div className="h-[250px] w-full">
                <ChartContainer config={chartConfig} className="h-full w-full">
                  <BarChart accessibilityLayer data={prediction.predictedSpending}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="category"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                    />
                    <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value as number)} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" formatter={(value) => formatCurrency(value as number)} />} />
                    <Bar dataKey="amount" fill="var(--color-amount)" radius={8} />
                  </BarChart>
                </ChartContainer>
              </div>
              {prediction.suggestions && prediction.suggestions.length > 0 && (
                <div className="rounded-lg border bg-accent/50 p-4">
                   <h4 className="text-sm font-semibold flex items-center gap-2 mb-2"><Lightbulb className="w-4 h-4 text-yellow-400" /> AI Suggestions to Reduce Spending:</h4>
                   <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                    {prediction.suggestions.map((s, i) => <li key={i}>{s.suggestion}</li>)}
                   </ul>
                </div>
              )}
            </div>
          ) : (
             <div className="flex h-[350px] items-center justify-center">
                <p className="text-muted-foreground">Click the button to generate your forecast.</p>
            </div>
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
