
import { userFinancialData } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Sparkles } from "lucide-react";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

async function SuggestionsList() {
    const suggestions = {
        savingsSuggestions: [
          { suggestion: 'You have a recurring subscription to a service you haven’t used in 3 months. Consider canceling it.', potentialSavings: 800 },
          { suggestion: 'Your spending on "Food" is 20% higher than last month. Try setting a budget for dining out.', potentialSavings: 2500 },
          { suggestion: 'Your electricity bill is high. Consider switching to energy-efficient appliances.', potentialSavings: 1500 },
        ],
      };

    if (!suggestions || suggestions.savingsSuggestions.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground">No savings suggestions available right now.</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {suggestions.savingsSuggestions.map((s, i) => (
                <Card key={i} className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-foreground">
                            <Lightbulb className="h-6 w-6 text-primary" />
                        </div>
                        <div className="grid gap-1">
                            <CardTitle>{s.suggestion}</CardTitle>
                            <CardDescription>
                                Estimated Potential Savings: <span className="font-bold text-primary">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(s.potentialSavings)}</span>
                            </CardDescription>
                        </div>
                    </CardHeader>
                </Card>
            ))}
        </div>
    );
}

export default function SavingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-accent" />
            <h1 className="text-3xl font-headline font-bold">AI Savings Hub</h1>
        </div>
        <p className="text-muted-foreground">
          Personalized suggestions from our AI to help you save more.
        </p>
      </div>
      
      <Suspense fallback={
        <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
        </div>
      }>
        <SuggestionsList />
      </Suspense>
    </div>
  );
}
