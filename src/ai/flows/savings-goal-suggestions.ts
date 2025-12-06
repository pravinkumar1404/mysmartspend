'use server';
/**
 * @fileOverview A flow for generating savings suggestions for a financial goal.
 *
 * - getSavingsGoalSuggestions - Generates savings suggestions for a financial goal.
 * - SavingsGoalSuggestionsInput - Input type for the getSavingsGoalSuggestions function.
 * - SavingsGoalSuggestionsOutput - Return type for the getSavingsGoalSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GoalSchema = z.object({
  name: z.string().describe('The name of the financial goal.'),
  targetAmount: z.number().describe('The target amount to save for the goal in INR.'),
  savedAmount: z.number().describe('The amount already saved for the goal in INR.'),
  targetDate: z.string().describe('The target date to achieve the goal (YYYY-MM-DD).'),
});

const BudgetSchema = z.object({
  category: z.string().describe('The budget category.'),
  limit: z.number().describe('The budget limit in INR.'),
  spent: z.number().describe('The amount spent in this category in INR.'),
});

const SavingsGoalSuggestionsInputSchema = z.object({
  goal: GoalSchema.describe('The financial goal the user wants to achieve.'),
  transactionHistory: z
    .string()
    .describe('A summary of the user\'s recent transaction history in JSON format.'),
  monthlyIncome: z.number().describe('The user\'s average monthly income in INR.'),
  budgets: z.array(BudgetSchema).describe('The user\'s defined budgets.'),
});
export type SavingsGoalSuggestionsInput = z.infer<typeof SavingsGoalSuggestionsInputSchema>;

const SuggestionSchema = z.object({
  suggestion: z.string().describe('A specific, actionable savings suggestion.'),
  explanation: z.string().describe('A brief explanation of why this suggestion is helpful.'),
  estimatedMonthlySavings: z
    .number()
    .describe('The estimated amount in INR that can be saved per month by following this suggestion.'),
});

const SavingsGoalSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(SuggestionSchema)
    .describe('An array of personalized savings suggestions to help the user reach their goal.'),
});
export type SavingsGoalSuggestionsOutput = z.infer<typeof SavingsGoalSuggestionsOutputSchema>;

export async function getSavingsGoalSuggestions(
  input: SavingsGoalSuggestionsInput
): Promise<SavingsGoalSuggestionsOutput> {
  return savingsGoalSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'savingsGoalSuggestionsPrompt',
  input: {schema: SavingsGoalSuggestionsInputSchema},
  output: {schema: SavingsGoalSuggestionsOutputSchema},
  prompt: `You are a friendly and encouraging financial advisor AI. Your goal is to help a user in India achieve their financial goal by providing actionable savings suggestions.

Analyze the user's goal, their income, their recent spending habits, and their budget performance to provide 3 personalized and realistic suggestions.

USER'S GOAL:
- Goal: {{goal.name}}
- Target Amount: Rs{{goal.targetAmount}}
- Already Saved: Rs{{goal.savedAmount}}
- Target Date: {{goal.targetDate}}

USER'S FINANCIALS:
- Monthly Income: Rs{{monthlyIncome}}
- Recent Transactions: {{{transactionHistory}}}
- Budgets:
{{#each budgets}}
  - Category: {{this.category}}, Limit: Rs{{this.limit}}, Spent: Rs{{this.spent}}
{{/each}}


Based on this information, generate a list of 3 actionable suggestions. For each suggestion, provide a brief explanation and an estimated monthly savings in INR. The suggestions should be practical for someone in India.

Focus on:
- Identifying high-spending categories where cuts can be made, especially where spending is close to or over budget.
- Suggesting specific actions (e.g., "Cancel your Zomato Gold subscription" instead of "Spend less on food").
- Recommending automated savings strategies.
- Suggesting investment options like mutual funds (e.g., SIP in an index fund), high-yield savings accounts, or other relevant savings schemes in India.
- Encouraging and positive language.

Output your response in the required JSON format.`,
});

const savingsGoalSuggestionsFlow = ai.defineFlow(
  {
    name: 'savingsGoalSuggestionsFlow',
    inputSchema: SavingsGoalSuggestionsInputSchema,
    outputSchema: SavingsGoalSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
