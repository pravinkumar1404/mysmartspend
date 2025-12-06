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

const PredictFutureSpendingOutputSchema = z.object({
  predictedSpending: z
    .string()
    .describe('A summary of predicted spending for the next 30 days.'),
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
  prompt: `You are a personal finance advisor. Analyze the user's historical transaction data and provide a summary of predicted spending for the next 30 days.

Transaction History: {{{transactionHistory}}}`,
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
