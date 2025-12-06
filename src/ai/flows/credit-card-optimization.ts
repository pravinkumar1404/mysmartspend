'use server';
/**
 * @fileOverview A flow for optimizing credit card usage.
 *
 * - optimizeCreditCardUsage - Generates tips for credit card optimization.
 * - OptimizeCreditCardUsageInput - Input type for the flow.
 * - OptimizeCreditCardUsageOutput - Return type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransactionSchema = z.object({
  id: z.string(),
  date: z.string(),
  merchant: z.string(),
  amount: z.number(),
  category: z.string(),
});

const OptimizeCreditCardUsageInputSchema = z.object({
  cardName: z.string().describe('The name of the credit card (e.g., "SBI Credit Card").'),
  transactions: z
    .array(TransactionSchema)
    .describe('A list of recent transactions made with this credit card.'),
  // In a real app, we might include card features like rewards rate, interest rate, etc.
});
export type OptimizeCreditCardUsageInput = z.infer<typeof OptimizeCreditCardUsageInputSchema>;

const SuggestionSchema = z.object({
  title: z.string().describe('A short, catchy title for the suggestion.'),
  suggestion: z.string().describe('A specific, actionable tip for the user.'),
  reasoning: z
    .string()
    .describe('A brief explanation of why this suggestion is beneficial, citing user\'s data if possible.'),
});

const OptimizeCreditCardUsageOutputSchema = z.object({
  suggestions: z
    .array(SuggestionSchema)
    .describe('An array of personalized suggestions to optimize credit card usage.'),
});
export type OptimizeCreditCardUsageOutput = z.infer<typeof OptimizeCreditCardUsageOutputSchema>;

export async function optimizeCreditCardUsage(
  input: OptimizeCreditCardUsageInput
): Promise<OptimizeCreditCardUsageOutput> {
  return creditCardOptimizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'creditCardOptimizationPrompt',
  input: {
    schema: z.object({
      cardName: z.string(),
      transactionsJSON: z.string(),
    }),
  },
  output: {schema: OptimizeCreditCardUsageOutputSchema},
  prompt: `You are a financial advisor AI specializing in credit card optimization for users in India.

Analyze the user's credit card transactions and provide 3 actionable suggestions on how they can better utilize their card and save money.

CARD:
- Name: {{cardName}}

TRANSACTIONS:
"""
{{{transactionsJSON}}}
"""

Based on this transaction data, generate a list of 3 actionable suggestions. For each suggestion, provide a title, the suggestion itself, and the reasoning behind it.

Focus on:
- Maximizing rewards (assuming standard reward points on categories like 'Shopping', 'Food').
- Identifying potential subscription savings or redundant charges.
- Suggesting payment strategies to avoid interest charges (e.g., paying the full balance).
- Highlighting spending habits in high-cost categories.
- Use encouraging and clear language.

Output your response in the required JSON format.`,
});

const creditCardOptimizationFlow = ai.defineFlow(
  {
    name: 'creditCardOptimizationFlow',
    inputSchema: OptimizeCreditCardUsageInputSchema,
    outputSchema: OptimizeCreditCardUsageOutputSchema,
  },
  async input => {
    const {output} = await prompt({
      cardName: input.cardName,
      transactionsJSON: JSON.stringify(input.transactions, null, 2),
    });
    return output!;
  }
);
