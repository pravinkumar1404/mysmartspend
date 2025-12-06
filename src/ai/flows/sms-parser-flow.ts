'use server';
/**
 * @fileOverview A flow for parsing transaction information from SMS messages.
 *
 * - parseSms - Parses transaction data from a raw SMS string.
 * - SmsParseInput - Input type for the parseSms function.
 * - SmsParseOutput - Return type for the parseSms function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmsParseInputSchema = z.object({
  smsText: z.string().describe('The raw text content of the financial transaction SMS.'),
});
export type SmsParseInput = z.infer<typeof SmsParseInputSchema>;

const ParsedTransactionSchema = z.object({
    merchant: z.string().describe("The merchant or entity where the transaction occurred (e.g., 'Zomato', 'Uber', 'Amazon')."),
    amount: z.number().describe('The transaction amount in INR.'),
    date: z.string().describe("The date of the transaction in 'YYYY-MM-DD' format."),
    type: z.enum(['debit', 'credit']).describe("The type of transaction ('debit' or 'credit')."),
    category: z.enum(['Food', 'Transport', 'Shopping', 'Entertainment', 'Utilities', 'Health', 'Other']).describe('The most likely spending category for this transaction.'),
});

const SmsParseOutputSchema = z.object({
  transactions: z.array(ParsedTransactionSchema).describe('An array of parsed transactions found in the SMS text.'),
});
export type SmsParseOutput = z.infer<typeof SmsParseOutputSchema>;

export async function parseSms(input: SmsParseInput): Promise<SmsParseOutput> {
  return smsParserFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smsParserPrompt',
  input: {schema: SmsParseInputSchema},
  output: {schema: SmsParseOutputSchema},
  prompt: `You are an expert at parsing financial transaction SMS messages from Indian banks. Your task is to extract transaction details from the following SMS text.

The SMS might contain multiple transactions. Identify all of them.

- Identify the merchant or vendor.
- Extract the amount, ensuring it's a number.
- Determine if the transaction is a 'debit' (money spent) or 'credit' (money received).
- Identify the date of the transaction. If the date is not present, use today's date: ${new Date().toISOString().split('T')[0]}.
- Categorize the spending into one of the following: 'Food', 'Transport', 'Shopping', 'Entertainment', 'Utilities', 'Health', 'Other'. 'Other' should be used for credits like salary or refunds.

SMS Text:
"""
{{{smsText}}}
"""

Analyze the text and return a JSON object containing a list of all parsed transactions.`,
});

const smsParserFlow = ai.defineFlow(
  {
    name: 'smsParserFlow',
    inputSchema: SmsParseInputSchema,
    outputSchema: SmsParseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
