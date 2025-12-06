import { budgets } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

function getProgressColor(value: number) {
  if (value > 90) return 'bg-destructive';
  if (value > 75) return 'bg-yellow-500';
  return 'bg-primary';
}

export default function BudgetsPage() {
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
            <Card key={budget.category}>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">{budget.category}</CardTitle>
                <CardDescription>
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(budget.spent)} spent of {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(budget.limit)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Progress value={percentage} indicatorClassName={cn(getProgressColor(percentage))} />
              </CardContent>
              <CardFooter className="pt-4">
                <p className="text-sm text-muted-foreground">
                  {remaining >= 0
                    ? `${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(remaining)} left`
                    : `${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Math.abs(remaining))} over`}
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
