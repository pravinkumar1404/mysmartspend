'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Loader2, PlusCircle, Sparkles, Lightbulb, CalendarDays, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { transactions } from '@/lib/data';
import {
  optimizeCreditCardUsage,
  OptimizeCreditCardUsageOutput,
} from '@/ai/flows/credit-card-optimization';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

export const initialAccounts = [
  {
    id: 'acc1',
    bankName: 'HDFC Bank',
    accountNumber: '**** **** **** 1234',
    type: 'Savings',
    balance: 150000,
    dueDate: undefined,
  },
  {
    id: 'acc2',
    bankName: 'ICICI Bank',
    accountNumber: '**** **** **** 5678',
    type: 'Savings',
    balance: 75000,
    dueDate: undefined,
  },
  {
    id: 'acc3',
    bankName: 'SBI Credit Card',
    accountNumber: '**** **** **** 9012',
    type: 'Credit',
    balance: -25000,
    dueDate: '2024-08-15',
  },
];

function CreditCardAISuggestions({ accountName }: { accountName: string }) {
  const [suggestions, setSuggestions] = useState<
    OptimizeCreditCardUsageOutput['suggestions']
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const handleGenerateSuggestions = async () => {
    setIsLoading(true);
    setHasGenerated(true);
    try {
      const cardTransactions = transactions.filter(
        (t) => t.account === accountName && t.type === 'debit'
      );
      const result = await optimizeCreditCardUsage({
        cardName: accountName,
        transactions: cardTransactions.map(t => ({...t, id: t.id || ''})),
      });
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error('Failed to get AI suggestions', error);
      // You could set an error state here
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Sparkles className="mr-2 h-4 w-4" />
          Get AI Tips
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>AI Credit Card Tips for {accountName}</DialogTitle>
          <DialogDescription>
            Smart suggestions to maximize your benefits and save money.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {!hasGenerated && (
            <div className="text-center">
              <p className="mb-4 text-muted-foreground">
                Click below to analyze your spending and get personalized tips.
              </p>
              <Button onClick={handleGenerateSuggestions} disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate Suggestions
              </Button>
            </div>
          )}

          {isLoading && hasGenerated && (
            <div className="flex items-center justify-center">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              <p>Analyzing your transactions...</p>
            </div>
          )}

          {!isLoading && hasGenerated && suggestions.length > 0 && (
            <div className="space-y-4">
              {suggestions.map((s, i) => (
                <div key={i} className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-foreground flex-shrink-0">
                        <Lightbulb className="h-5 w-5" />
                    </div>
                    <div>
                        <h4 className="font-semibold">{s.title}</h4>
                        <p className="text-sm text-muted-foreground">{s.suggestion}</p>
                        <p className="text-xs text-muted-foreground mt-1 italic">
                           {s.reasoning}
                        </p>
                    </div>
                </div>
              ))}
            </div>
          )}
           {!isLoading && hasGenerated && suggestions.length === 0 && (
             <p className="text-center text-muted-foreground">Could not generate suggestions at this time.</p>
           )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const { toast } = useToast();

  const handleDeleteAccount = (id: string) => {
    const accountToDelete = accounts.find(a => a.id === id);
    setAccounts(accounts.filter(a => a.id !== id));
    toast({
        title: "Account Deleted",
        description: `The account ${accountToDelete?.bankName} has been removed.`,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Accounts</h1>
          <p className="text-muted-foreground">
            Manage your linked bank accounts and cards.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/import">
            <PlusCircle className="mr-2 h-4 w-4" /> Link New Account
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Linked Accounts</CardTitle>
          <CardDescription>
            Your financial accounts are securely linked for automatic expense
            tracking.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {accounts.map((account, index) => (
              <div key={account.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className='flex-1'>
                    <p className="font-medium">
                      {account.bankName} ({account.type})
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {account.accountNumber}
                    </p>
                    {account.type === 'Credit' && account.dueDate && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                            <CalendarDays className="h-4 w-4" />
                            <span>Due Date: {format(new Date(account.dueDate), 'do MMMM yyyy')}</span>
                        </div>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                     <div className="text-right">
                        <p className="text-lg font-bold">
                        Rs {new Intl.NumberFormat('en-IN').format(Math.abs(account.balance))}
                        </p>
                        <p
                        className={`text-sm ${
                            account.balance >= 0
                            ? 'text-green-600'
                            : 'text-destructive'
                        }`}
                        >
                        {account.balance >= 0 ? 'Available' : 'Due'}
                        </p>
                    </div>
                    {account.type === 'Credit' && <CreditCardAISuggestions accountName={account.bankName} />}
                    <AlertDialog>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => toast({ title: "Coming Soon!", description: "Editing accounts will be available soon."})}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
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
                                This action cannot be undone. This will permanently delete your
                                account for {account.bankName}.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteAccount(account.id)} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                {index < accounts.length - 1 && <Separator className="my-4" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center p-6 text-center">
          <PlusCircle className="mb-2 h-8 w-8 text-muted-foreground" />
          <h3 className="text-lg font-medium">Link Another Account</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            Securely connect more accounts via SMS import.
          </p>
          <Button variant="outline" asChild>
            <Link href="/dashboard/import">Start Import</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
