'use client';
import { budgets as initialBudgets } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Edit, MoreVertical, PlusCircle, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { useToast } from '@/hooks/use-toast';
import { Budget } from '@/lib/types';


function getProgressColor(value: number) {
  if (value > 90) return 'bg-destructive';
  if (value > 75) return 'bg-yellow-500';
  return 'bg-primary';
}

export default function BudgetsPage() {
    const [budgets, setBudgets] = useState(initialBudgets);
    const { toast } = useToast();

    const handleDelete = (category: string) => {
        setBudgets(budgets.filter(b => b.category !== category));
        toast({
            title: "Budget Deleted",
            description: `The budget for ${category} has been removed.`,
        });
    };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
            <h1 className="text-3xl font-headline font-bold">Budgets</h1>
            <p className="text-muted-foreground">Manage your monthly spending limits.</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Create Budget
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {budgets.map((budget) => {
          const percentage = (budget.spent / budget.limit) * 100;
          const remaining = budget.limit - budget.spent;

          return (
            <Card key={budget.category} className="flex flex-col">
              <CardHeader className="pb-4 flex-row items-start justify-between">
                <div>
                    <CardTitle className="text-lg">{budget.category}</CardTitle>
                    <CardDescription>
                    Rs {new Intl.NumberFormat('en-IN').format(budget.spent)} spent of Rs {new Intl.NumberFormat('en-IN').format(budget.limit)}
                    </CardDescription>
                </div>
                 <AlertDialog>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => toast({ title: "Coming Soon!", description: "Editing will be available soon."})}>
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
                            budget for {budget.category}.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(budget.category)} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
              </CardHeader>
              <CardContent>
                <Progress value={percentage} indicatorClassName={cn(getProgressColor(percentage))} />
              </CardContent>
              <CardFooter className="pt-4 mt-auto">
                <p className="text-sm text-muted-foreground">
                  {remaining >= 0
                    ? `Rs ${new Intl.NumberFormat('en-IN').format(remaining)} left`
                    : `Rs ${new Intl.NumberFormat('en-IN').format(Math.abs(remaining))} over`}
                </p>
              </CardFooter>
            </Card>
          );
        })}
         <Card className="flex items-center justify-center border-dashed">
            <Button variant="ghost">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Budget
            </Button>
        </Card>
      </div>
    </div>
  );
}
