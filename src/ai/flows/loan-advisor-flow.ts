'use server';
/**
 * @fileOverview An AI flow for providing loan advice.
 *
 * - getLoanAdvice - Generates advice on different loan types.
 * - LoanAdvisorInput - Input type for the flow.
 * - LoanAdvisorOutput - Return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const LoanAdvisorInputSchema = z.object({
  purpose: z.string().describe('The reason the user needs a loan (e.g., "Buy a car", "Home renovation", "Education").'),
  amount: z.number().describe('The desired loan amount in INR.'),
  monthlyIncome: z.number().describe('The user\'s approximate monthly income in INR.'),
  creditScore: z.number().describe('The user\'s approximate credit score (e.g., 750).'),
});
export type LoanAdvisorInput = z.infer<typeof LoanAdvisorInputSchema>;

const LoanSuggestionSchema = z.object({
  loanType: z.string().describe('The type of loan being suggested (e.g., "Personal Loan", "Home Loan").'),
  description: z.string().describe('A brief description of this loan type.'),
  pros: z.array(z.string()).describe('A list of advantages for this loan type.'),
  cons: z.array(z.string()).describe('A list of disadvantages for this loan type.'),
  suitability: z.string().describe('Why this loan type might be suitable for the user\'s specific situation.'),
});

export const LoanAdvisorOutputSchema = z.object({
  suggestions: z.array(LoanSuggestionSchema).describe('An array of 2-3 loan suggestions.'),
});
export type LoanAdvisorOutput = z.infer<typeof LoanAdvisorOutputSchema>;

export async function getLoanAdvice(input: LoanAdvisorInput): Promise<LoanAdvisorOutput> {
  return loanAdvisorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'loanAdvisorPrompt',
  input: { schema: LoanAdvisorInputSchema },
  output: { schema: LoanAdvisorOutputSchema },
  prompt: `You are an expert financial advisor AI in India. Your task is to provide clear and helpful loan advice to a user.

Analyze the user's situation and provide 2-3 suitable loan options.

USER'S SITUATION:
- Purpose of Loan: {{purpose}}
- Desired Amount: ₹{{amount}}
- Monthly Income: ₹{{monthlyIncome}}
- Credit Score: {{creditScore}}

Based on this information, evaluate common loan types in India (like Personal Loan, Home Loan, Car Loan, Gold Loan, Loan Against Property) and suggest the most relevant ones.

For each suggestion, you MUST provide:
- The loan type.
- A brief description.
- 2-3 key "pros" (advantages).
- 2-3 key "cons" (disadvantages).
- A "suitability" explanation connecting the loan type to the user's specific purpose and financial profile.

Keep the language simple, clear, and encouraging. Focus on educating the user so they can make an informed decision.

Output your response in the required JSON format.`,
});

const loanAdvisorFlow = ai.defineFlow(
  {
    name: 'loanAdvisorFlow',
    inputSchema: LoanAdvisorInputSchema,
    outputSchema: LoanAdvisorOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
