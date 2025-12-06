'use server';

/**
 * @fileOverview Predicts future spending based on historical transaction data
 * and provides suggestions if spending exceeds a defined limit.
 *
 * - predictFutureSpending - A function that predicts future spending.
 * - PredictFutureSpendingInput - The input type for the predictFutureSpending function.
 * - PredictFutureSpendingOutput - The return type for the predictFuturespending function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictFutureSpendingInputSchema = z.object({
  transactionHistory: z.string().describe('Historical transaction data in JSON format.'),
  spendingLimit: z.number().describe('The user-defined monthly spending limit in INR.'),
  totalProjectedSpending: z.number().describe('The current total projected spending for the month in INR.'),
});

export type PredictFutureSpendingInput = z.infer<typeof PredictFutureSpendingInputSchema>;

const PredictedCategorySpendingSchema = z.object({
    category: z.string().describe("The spending category (e.g., 'Food', 'Shopping')."),
    amount: z.number().describe('The predicted spending amount in INR for that category.'),
});

const SuggestionSchema = z.object({
    suggestion: z.string().describe('A specific, actionable suggestion to reduce spending.'),
});

const PredictFutureSpendingOutputSchema = z.object({
  predictedSpending: z
    .array(PredictedCategorySpendingSchema)
    .describe('An array of predicted spending for the next 30 days, broken down by category.'),
  suggestions: z.array(SuggestionSchema).optional().describe('An array of suggestions to reduce spending if the projected amount is over the limit.'),
});


export type PredictFutureSpendingOutput = z.infer<typeof PredictFutureSpendingOutputSchema>;

export async function predictFutureSpending(input: PredictFutureSpendingInput): Promise<
  PredictFutureSpendingOutput
> {
  return predictFutureSpendingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictFutureSpendingPrompt',
  input: {schema: PredictFutureSpendingInputSchema},
  output: {schema: PredictFutureSpendingOutputSchema},
  prompt: `You are a personal finance advisor. Your task is to analyze the user's spending and provide a forecast and actionable advice.

Analyze the user's historical transaction data to predict their discretionary spending for the next 30 days. Break this down by major categories like 'Food', 'Shopping', 'Transport', and 'Entertainment'.

Transaction History: {{{transactionHistory}}}
User's Monthly Spending Limit: {{spendingLimit}}
User's Current Total Projected Spending: {{totalProjectedSpending}}

1.  **Output the Forecast:** First, you MUST create a 'predictedSpending' array in the JSON output. Each item in the array should be an object with a 'category' and a predicted 'amount'.

2.  **Check the Limit:** Compare the 'totalProjectedSpending' with the 'spendingLimit'.

3.  **Generate Actionable Suggestions:** If, and only if, 'totalProjectedSpending' is greater than 'spendingLimit', you MUST generate a 'suggestions' array in the JSON output. This array must contain 2-3 specific, actionable suggestions for how the user can cut costs in their highest spending categories. For example, instead of saying "spend less on food," suggest "try reducing dining out to once a week" or "look for deals on your frequent online shopping sites."`,
});

const predictFutureSpendingFlow = ai.defineFlow(
  {
    name: 'predictFutureSpendingFlow',
    inputSchema: PredictFutureSpendingInputSchema,
    outputSchema: PredictFutureSpendingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
