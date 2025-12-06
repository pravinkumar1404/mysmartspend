'use server';
/**
 * @fileOverview An AI flow for providing loan advice.
 *
 * - getLoanAdvice - Generates advice on different loan types.
 */

import { ai } from '@/ai/genkit';
import {
  LoanAdvisorInputSchema,
  LoanAdvisorOutputSchema,
  type LoanAdvisorInput,
  type LoanAdvisorOutput,
} from '@/ai/schemas/loan-advisor-schema';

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
- Desired Amount: Rs{{amount}}
- Monthly Income: Rs{{monthlyIncome}}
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
