
'use client';

import { useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { incomes as initialIncomes } from '@/lib/data';
import { Income } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { CircleDollarSign, PlusCircle, CalendarIcon, MoreVertical, Edit, Trash2 } from 'lucide-react';

const formatCurrency = (value: number) => {
    return `Rs ${new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
    }).format(value)}`;
};

function IncomeForm({ onSave, incomeToEdit, onComplete }: { onSave: (income: Omit<Income, 'id'>) => void, incomeToEdit?: Income, onComplete: () => void }) {
    const [source, setSource] = useState(incomeToEdit?.source || '');
    const [amount, setAmount] = useState(incomeToEdit?.amount.toString() || '');
    const [type, setType] = useState<Income['type'] | ''>(incomeToEdit?.type || '');
    const [frequency, setFrequency] = useState<Income['frequency'] | ''>(incomeToEdit?.frequency || '');
    const [nextPayday, setNextPayday] = useState<Date | undefined>(incomeToEdit ? new Date(incomeToEdit.nextPayday) : new Date());
    const { toast } = useToast();

    const handleSave = () => {
        if (!source || !amount || !type || !frequency || !nextPayday) {
            toast({
                variant: 'destructive',
                title: 'Missing Fields',
                description: 'Please fill out all the fields.',
            });
            return;
        }

        onSave({
            source,
            amount: parseFloat(amount),
            type: type as Income['type'],
            frequency: frequency as Income['frequency'],
            nextPayday: format(nextPayday, 'yyyy-MM-dd'),
        });
        onComplete();
    };

    return (
        <>
            <div className="grid gap-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="source">Income Source</Label>
                    <Input id="source" value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g., Monthly Salary" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g., 85000" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="type">Type</Label>
                        <Select onValueChange={(v) => setType(v as Income['type'])} value={type}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Salary">Salary</SelectItem>
                                <SelectItem value="Rental">Rental</SelectItem>
                                <SelectItem value="Investment">Investment</SelectItem>
                                <SelectItem value="Freelance">Freelance</SelectItem>
                                <SelectItem value="Gift">Gift</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="frequency">Frequency</Label>
                        <Select onValueChange={(v) => setFrequency(v as Income['frequency'])} value={frequency}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Monthly">Monthly</SelectItem>
                                <SelectItem value="One-Time">One-Time</SelectItem>
                                <SelectItem value="Yearly">Yearly</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="next-payday">Next Payday / Date Received</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn("w-full justify-start text-left font-normal", !nextPayday && "text-muted-foreground")}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {nextPayday ? format(nextPayday, "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={nextPayday} onSelect={setNextPayday} initialFocus />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>
            <DialogFooter>
                <Button onClick={handleSave}>{incomeToEdit ? 'Save Changes' : 'Add Income'}</Button>
            </DialogFooter>
        </>
    );
}

function AddIncomeDialog({ onAdd }: { onAdd: (income: Income) => void }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();

    const handleSave = (incomeData: Omit<Income, 'id'>) => {
        const newIncome = { id: `inc-${Date.now()}`, ...incomeData };
        onAdd(newIncome);
        toast({
            title: 'Income Added',
            description: `${newIncome.source} has been added to your income sources.`,
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button><PlusCircle className="mr-2 h-4 w-4" /> Add Income</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Income Source</DialogTitle>
                    <DialogDescription>Track a new source of income.</DialogDescription>
                </DialogHeader>
                <IncomeForm onSave={handleSave} onComplete={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}

function EditIncomeDialog({ onEdit, income, children }: { onEdit: (income: Income) => void, income: Income, children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();

    const handleSave = (incomeData: Omit<Income, 'id'>) => {
        const updatedIncome = { id: income.id, ...incomeData };
        onEdit(updatedIncome);
        toast({
            title: 'Income Updated',
            description: `${updatedIncome.source} has been successfully updated.`,
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Income Source</DialogTitle>
                    <DialogDescription>Update details for {income.source}.</DialogDescription>
                </DialogHeader>
                <IncomeForm onSave={handleSave} incomeToEdit={income} onComplete={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}


export default function IncomePage() {
    const [incomes, setIncomes] = useState<Income[]>(initialIncomes);
    const { toast } = useToast();

    const handleAddIncome = (newIncome: Income) => {
        setIncomes(prev => [newIncome, ...prev]);
    };

    const handleEditIncome = (updatedIncome: Income) => {
        setIncomes(prev => prev.map(inc => inc.id === updatedIncome.id ? updatedIncome : inc));
    };

    const handleDeleteIncome = (id: string) => {
        const incomeToDelete = incomes.find(inc => inc.id === id);
        setIncomes(prev => prev.filter(inc => inc.id !== id));
        toast({
            title: "Income Source Deleted",
            description: `The income source "${incomeToDelete?.source}" has been removed.`,
        });
    };

    const totalMonthlyIncome = incomes
        .filter(i => i.frequency === 'Monthly')
        .reduce((sum, i) => sum + i.amount, 0);

    const totalOneTimeIncome = incomes
        .filter(i => i.frequency === 'One-Time')
        .reduce((sum, i) => sum + i.amount, 0);
    
    const totalYearlyIncome = incomes
        .filter(i => i.frequency === 'Yearly')
        .reduce((sum, i) => sum + i.amount, 0);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-headline font-bold flex items-center gap-2">
                        <CircleDollarSign className="w-8 h-8" />
                        Income Sources
                    </h1>
                    <p className="text-muted-foreground">
                        Track and manage your sources of income.
                    </p>
                </div>
                <AddIncomeDialog onAdd={handleAddIncome} />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Total Monthly Income</CardTitle>
                        <CardDescription>Recurring income received every month.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{formatCurrency(totalMonthlyIncome)}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>One-Time Income (This period)</CardTitle>
                        <CardDescription>Irregular income like bonuses or gifts.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{formatCurrency(totalOneTimeIncome)}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Yearly Income</CardTitle>
                        <CardDescription>Income received annually.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{formatCurrency(totalYearlyIncome)}</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Income Breakdown</CardTitle>
                    <CardDescription>A detailed list of all your income sources.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {incomes.map((income) => (
                            <div key={income.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                                <div>
                                    <p className="font-semibold">{income.source}</p>
                                    <p className="text-sm text-muted-foreground">{income.type} &bull; {income.frequency}</p>
                                </div>
                                <div className='flex items-center gap-4'>
                                    <div>
                                        <p className="font-bold text-lg text-right text-green-600">{formatCurrency(income.amount)}</p>
                                        <p className="text-xs text-muted-foreground text-right">Next: {format(new Date(income.nextPayday), 'do MMM yyyy')}</p>
                                    </div>
                                    <AlertDialog>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <EditIncomeDialog onEdit={handleEditIncome} income={income}>
                                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                        <Edit className="mr-2 h-4 w-4"/> Edit
                                                    </DropdownMenuItem>
                                                </EditIncomeDialog>
                                                <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem className="text-destructive">
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                    </DropdownMenuItem>
                                                </AlertDialogTrigger>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete the income source "{income.source}".
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDeleteIncome(income.id)} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

        </div>
    );
}
