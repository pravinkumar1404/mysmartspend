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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { goals as initialGoals, userFinancialData, budgets } from '@/lib/data';
import { Goal } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PlusCircle, Lightbulb, Target, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { format, differenceInMonths } from 'date-fns';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getSavingsGoalSuggestions, SavingsGoalSuggestionsOutput } from '@/ai/flows/savings-goal-suggestions';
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

function getProgressColor(value: number) {
  if (value > 90) return 'bg-green-600';
  if (value > 75) return 'bg-yellow-500';
  return 'bg-primary';
}

function GoalCard({ goal, onDelete }: { goal: Goal, onDelete: (id: string) => void }) {
  const [suggestions, setSuggestions] =
    useState<SavingsGoalSuggestionsOutput['suggestions']>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchSuggestions() {
      try {
        setLoadingSuggestions(true);
        const result = await getSavingsGoalSuggestions({
          goal: {
            name: goal.name,
            targetAmount: goal.targetAmount,
            savedAmount: goal.savedAmount,
            targetDate: goal.targetDate,
          },
          transactionHistory: JSON.stringify(
            userFinancialData.transactionHistory
          ),
          monthlyIncome: userFinancialData.income,
          budgets: budgets,
        });
        setSuggestions(result.suggestions);
      } catch (error) {
        console.error('Failed to fetch AI suggestions:', error);
        // Optionally set some error state to show in the UI
      } finally {
        setLoadingSuggestions(false);
      }
    }

    fetchSuggestions();
  }, [goal]);

  const percentage = (goal.savedAmount / goal.targetAmount) * 100;
  const remaining = goal.targetAmount - goal.savedAmount;
  const monthsLeft = differenceInMonths(new Date(goal.targetDate), new Date());
  const monthlyContribution =
    remaining > 0 && monthsLeft > 0 ? remaining / monthsLeft : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{goal.name}</CardTitle>
            <span className="text-sm font-medium text-muted-foreground">
              Target: {format(new Date(goal.targetDate), 'MMM yyyy')}
            </span>
          </div>
          <AlertDialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toast({title: "Coming soon!", description: "Editing will be available in a future update."})}>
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
                    This action cannot be undone. This will permanently delete your goal
                    "{goal.name}".
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(goal.id)} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <CardDescription>
          Rs {new Intl.NumberFormat('en-IN').format(goal.savedAmount)} saved of Rs{' '}
          {new Intl.NumberFormat('en-IN').format(goal.targetAmount)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Progress
          value={percentage}
          indicatorClassName={cn(getProgressColor(percentage))}
        />
        <div className="mt-4 flex justify-between text-sm text-muted-foreground">
          <span>
            {remaining > 0
              ? `Rs ${new Intl.NumberFormat('en-IN').format(remaining)} left`
              : 'Goal Reached!'}
          </span>
          <span>
            {monthlyContribution > 0 &&
              `~Rs ${new Intl.NumberFormat('en-IN').format(
                monthlyContribution
              )}/month`}
          </span>
        </div>
      </CardContent>
      <CardFooter className="flex-col items-start gap-4">
        <h4 className="text-sm font-semibold flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-yellow-400" /> AI Suggestions to
          reach your goal faster:
        </h4>
        {loadingSuggestions ? (
          <div className="space-y-2 text-sm text-muted-foreground w-full">
            <p className="animate-pulse">Generating suggestions...</p>
          </div>
        ) : (
          <div className="space-y-2 text-sm text-muted-foreground">
            {suggestions.map((suggestion, index) => (
              <p key={index}>
                - {suggestion.suggestion} (Est. savings: Rs{' '}
                {new Intl.NumberFormat('en-IN').format(
                  suggestion.estimatedMonthlySavings
                )}
                )
              </p>
            ))}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const { toast } = useToast();

  const handleCreateGoal = () => {
    if (!goalName || !targetAmount || !targetDate) {
      toast({
        variant: 'destructive',
        title: 'Missing Fields',
        description: 'Please fill out all the fields to create a goal.',
      });
      return;
    }

    const newGoal: Goal = {
      id: `goal${goals.length + 1}`,
      name: goalName,
      targetAmount: parseFloat(targetAmount),
      savedAmount: 0,
      targetDate: targetDate,
    };

    setGoals([...goals, newGoal]);

    // Reset form
    setGoalName('');
    setTargetAmount('');
    setTargetDate('');

    toast({
      title: 'Goal Created!',
      description: `Your new goal "${goalName}" has been added.`,
    });
  };

  const handleDeleteGoal = (id: string) => {
    const goalToDelete = goals.find(g => g.id === id);
    setGoals(goals.filter((g) => g.id !== id));
    toast({
        title: "Goal Deleted",
        description: `The goal "${goalToDelete?.name}" has been removed.`
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-2">
            <Target className="w-8 h-8" /> Financial Goals
          </h1>
          <p className="text-muted-foreground">
            Set and track your savings goals with AI-powered insights.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} onDelete={handleDeleteGoal} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create a New Goal</CardTitle>
          <CardDescription>What are you saving for?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="goal-name">Goal Name</Label>
            <Input
              id="goal-name"
              placeholder="e.g., European Vacation"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="target-amount">Target Amount (INR)</Label>
              <Input
                id="target-amount"
                type="number"
                placeholder="50000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="target-date">Target Date</Label>
              <Input
                id="target-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleCreateGoal}>
            <PlusCircle className="mr-2 h-4 w-4" /> Create Goal
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
