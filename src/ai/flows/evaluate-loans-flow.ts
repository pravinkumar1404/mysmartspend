'use server';
/**
 * @fileOverview An AI flow for evaluating a user's existing loans.
 *
 * - evaluateLoans - Analyzes a portfolio of loans and provides evaluations and prepayment advice.
 * - EvaluateLoansInput - Input type for the flow.
 * - EvaluateLoansOutput - Return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const LoanSchema = z.object({
    id: z.string(),
    lender: z.string(),
    type: z.enum(['Personal', 'Home', 'Car', 'Education']),
    totalAmount: z.number(),
    amountPaid: z.number(),
    interestRate: z.number(),
    loanTermYears: z.number(),
    startDate: z.string(),
});

const EvaluateLoansInputSchema = z.object({
  loans: z.array(LoanSchema).describe("An array of the user's current loans."),
});
export type EvaluateLoansInput = z.infer<typeof EvaluateLoansInputSchema>;


const LoanEvaluationSchema = z.object({
    loanId: z.string().describe("The ID of the loan being evaluated."),
    classification: z.enum(['Good', 'Bad', 'Neutral']).describe("A classification of the loan: 'Good' (low interest), 'Bad' (high interest, consider refinancing), or 'Neutral'."),
    reasoning: z.string().describe("A brief, one-sentence explanation for the classification, mentioning the interest rate.")
});

const EvaluateLoansOutputSchema = z.object({
  evaluations: z.array(LoanEvaluationSchema).describe("An array of evaluations for each loan provided."),
  prepaymentAdvice: z.string().optional().describe("If there are 'Bad' loans, this field contains advice on prepaying the highest interest loan to save money. Otherwise, it's omitted."),
});
export type EvaluateLoansOutput = z.infer<typeof EvaluateLoansOutputSchema>;


export async function evaluateLoans(input: EvaluateLoansInput): Promise<EvaluateLoansOutput> {
  return evaluateLoansFlow(input);
}


const prompt = ai.definePrompt({
  name: 'evaluateLoansPrompt',
  input: { schema: z.object({ loansAsJsonString: z.string() }) },
  output: { schema: EvaluateLoansOutputSchema },
  prompt: `You are an expert financial analyst AI for the Indian market. Your task is to evaluate a user's existing loan portfolio.

Current date is ${new Date().toLocaleDateString('en-CA')}.

General Interest Rate Benchmarks for Classification in India:
- Home Loans: Good (< 8%), Neutral (8-9.5%), Bad (> 9.5%)
- Car Loans: Good (< 9%), Neutral (9-11%), Bad (> 11%)
- Personal Loans: Good (< 12%), Neutral (12-16%), Bad (> 16%)
- Education Loans: Good (< 9%), Neutral (9-12%), Bad (> 12%)

USER'S LOANS:
{{{loansAsJsonString}}}

For each loan in the user's portfolio, you MUST:
1. Compare its interest rate to the benchmarks for its type.
2. Classify it as "Good", "Bad", or "Neutral". A high interest rate is the primary factor for a "Bad" rating.
3. Provide a brief, one-sentence reasoning for your classification.
4. Return an evaluation object with the 'loanId', 'classification', and 'reasoning'.

After evaluating all loans, check if there are any loans classified as "Bad".
- If there are "Bad" loans, you MUST provide 'prepaymentAdvice'. Identify the loan with the highest interest rate and suggest that the user consider prepaying it to save on interest costs. Give a simple, encouraging statement about the long-term savings.
- If there are no "Bad" loans, you MUST OMIT the 'prepaymentAdvice' field from the output.

Output your response in the required JSON format.`,
});

const evaluateLoansFlow = ai.defineFlow(
  {
    name: 'evaluateLoansFlow',
    inputSchema: EvaluateLoansInputSchema,
    outputSchema: EvaluateLoansOutputSchema,
  },
  async (input) => {
    const { output } = await prompt({ loansAsJsonString: JSON.stringify(input.loans) });
    return output!;
  }
);
