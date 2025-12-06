'use server';

/**
 * @fileOverview This file defines the personalized savings suggestions flow.
 *
 * The flow takes user's transaction history, spending habits, and
 * financial data as input, and provides personalized savings suggestions.
 *
 * @exported
 * - `getPersonalizedSavingsSuggestions`: Function to trigger the personalized savings suggestions flow.
 * - `PersonalizedSavingsSuggestionsInput`: Input type for the flow.
 * - `PersonalizedSavingsSuggestionsOutput`: Output type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransactionSchema = z.object({
  amount: z.number(),
  merchant: z.string(),
  category: z.string(),
  date: z.string(),
});

const UserFinancialDataSchema = z.object({
  transactionHistory: z.array(TransactionSchema),
  income: z.number().describe('monthly income'),
  emiRatio: z.number().describe('EMI to income ratio'),
});

const PersonalizedSavingsSuggestionsInputSchema = z.object({
  userFinancialData: UserFinancialDataSchema.describe("User's financial data including transaction history, income, and EMI ratio."),
});
export type PersonalizedSavingsSuggestionsInput = z.infer<typeof PersonalizedSavingsSuggestionsInputSchema>;

const SavingsSuggestionSchema = z.object({
  suggestion: z.string().describe('A personalized savings suggestion.'),
  potentialSavings: z.number().describe('The potential savings amount.'),
});

const PersonalizedSavingsSuggestionsOutputSchema = z.object({
  savingsSuggestions: z.array(SavingsSuggestionSchema).describe('An array of personalized savings suggestions.'),
});
export type PersonalizedSavingsSuggestionsOutput = z.infer<typeof PersonalizedSavingsSuggestionsOutputSchema>;

export async function getPersonalizedSavingsSuggestions(
  input: PersonalizedSavingsSuggestionsInput
): Promise<PersonalizedSavingsSuggestionsOutput> {
  return personalizedSavingsSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedSavingsSuggestionsPrompt',
  input: {schema: PersonalizedSavingsSuggestionsInputSchema},
  output: {schema: PersonalizedSavingsSuggestionsOutputSchema},
  prompt: `You are an AI assistant designed to provide personalized savings suggestions based on a user's financial data.

  Analyze the user's transaction history, income, and EMI ratio to identify potential savings opportunities. Provide specific and actionable suggestions with estimated potential savings.

  User Financial Data:
  Transaction History: {{#each userFinancialData.transactionHistory}}- Amount: {{this.amount}}, Merchant: {{this.merchant}}, Category: {{this.category}}, Date: {{this.date}}\n{{/each}}
  Income: {{userFinancialData.income}}
  EMI Ratio: {{userFinancialData.emiRatio}}

  Based on this data, what personalized savings suggestions can you provide to the user? Suggest at least three ideas.

  Format your output as a JSON object with a 'savingsSuggestions' array. Each object in the array should have a 'suggestion' and a 'potentialSavings' field.
  `,
});

const personalizedSavingsSuggestionsFlow = ai.defineFlow(
  {
    name: 'personalizedSavingsSuggestionsFlow',
    inputSchema: PersonalizedSavingsSuggestionsInputSchema,
    outputSchema: PersonalizedSavingsSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
