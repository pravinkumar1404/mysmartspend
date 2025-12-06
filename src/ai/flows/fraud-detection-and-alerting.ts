'use server';
/**
 * @fileOverview Implements fraud detection and alerting flow.
 *
 * - detectFraudAndAlert - Detects fraudulent transactions and generates alerts.
 * - DetectFraudAndAlertInput - Input type for the detectFraudAndAlert function.
 * - DetectFraudAndAlertOutput - Return type for the detectFraudAndAlert function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransactionSchema = z.object({
  amount: z.number().describe('The transaction amount.'),
  merchant: z.string().describe('The name of the merchant.'),
  date: z.string().describe('The date of the transaction.'),
  accountNumber: z.string().describe('The account number used for the transaction.'),
  category: z.string().describe('The category of the transaction.'),
});

const DetectFraudAndAlertInputSchema = z.object({
  transaction: TransactionSchema.describe('The transaction to evaluate for fraud.'),
  userSpendingHabits: z
    .string()
    .describe(
      'A summary of the user most recent spending habits, including categories, merchants, and amounts.'
    ),
});
export type DetectFraudAndAlertInput = z.infer<typeof DetectFraudAndAlertInputSchema>;

const DetectFraudAndAlertOutputSchema = z.object({
  isFraudulent: z.boolean().describe('Whether the transaction is potentially fraudulent.'),
  alertMessage: z.string().describe('A message describing the potential fraud.'),
});
export type DetectFraudAndAlertOutput = z.infer<typeof DetectFraudAndAlertOutputSchema>;

export async function detectFraudAndAlert(
  input: DetectFraudAndAlertInput
): Promise<DetectFraudAndAlertOutput> {
  return detectFraudAndAlertFlow(input);
}

const detectFraudAndAlertPrompt = ai.definePrompt({
  name: 'detectFraudAndAlertPrompt',
  input: {schema: DetectFraudAndAlertInputSchema},
  output: {schema: DetectFraudAndAlertOutputSchema},
  prompt: `You are an expert fraud detection system.

You will receive a transaction and the user's recent spending habits.  Your job is to determine if the transaction is fraudulent based on the amount, merchant, time, and frequency.

Transaction: {{transaction}}
User Spending Habits: {{userSpendingHabits}}

Based on this information, determine if the transaction is fraudulent and generate an alert message if it is.
Set the isFraudulent output field appropriately.

Consider these factors:
- Amount exceeding 3x the category average
- Multiple transactions at different merchants within 10 minutes
- Transactions between 11 PM and 5 AM for high amounts.

Ensure that the fraud explanation in alertMessage is easily understandable by the user.

Output in JSON format.`,
});

const detectFraudAndAlertFlow = ai.defineFlow(
  {
    name: 'detectFraudAndAlertFlow',
    inputSchema: DetectFraudAndAlertInputSchema,
    outputSchema: DetectFraudAndAlertOutputSchema,
  },
  async input => {
    const {output} = await detectFraudAndAlertPrompt(input);
    return output!;
  }
);
