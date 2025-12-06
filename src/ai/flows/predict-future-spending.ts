'use server';

/**
 * @fileOverview Predicts future spending based on historical transaction data.
 *
 * - predictFutureSpending - A function that predicts future spending.
 * - PredictFutureSpendingInput - The input type for the predictFutureSpending function.
 * - PredictFutureSpendingOutput - The return type for the predictFutureSpending function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictFutureSpendingInputSchema = z.object({
  transactionHistory: z.string().describe('Historical transaction data in JSON format.'),
});

export type PredictFutureSpendingInput = z.infer<typeof PredictFutureSpendingInputSchema>;

const PredictedCategorySpendingSchema = z.object({
    category: z.string().describe("The spending category (e.g., 'Food', 'Shopping')."),
    amount: z.number().describe('The predicted spending amount in INR for that category.'),
});

const PredictFutureSpendingOutputSchema = z.object({
  predictedSpending: z
    .array(PredictedCategorySpendingSchema)
    .describe('An array of predicted spending for the next 30 days, broken down by category.'),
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
  prompt: `You are a personal finance advisor. Analyze the user's historical transaction data and predict their discretionary spending for the next 30 days, broken down by category.

Consider the user's spending patterns and predict a likely amount for major categories like 'Food', 'Shopping', 'Transport', and 'Entertainment'.

Transaction History: {{{transactionHistory}}}

Output a JSON object with a 'predictedSpending' array, where each item has a 'category' and a predicted 'amount'.`,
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
