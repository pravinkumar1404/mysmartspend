import { z } from 'genkit';

export const LoanAdvisorInputSchema = z.object({
  purpose: z.string().describe('The reason the user needs a loan (e.g., "Buy a car", "Home renovation", "Education").'),
  amount: z.number().describe('The desired loan amount in INR.'),
  monthlyIncome: z.number().describe("The user's approximate monthly income in INR."),
  creditScore: z.number().describe("The user's approximate credit score (e.g., 750)."),
});
export type LoanAdvisorInput = z.infer<typeof LoanAdvisorInputSchema>;

const LoanSuggestionSchema = z.object({
  loanType: z.string().describe('The type of loan being suggested (e.g., "Personal Loan", "Home Loan").'),
  description: z.string().describe('A brief description of this loan type.'),
  pros: z.array(z.string()).describe('A list of advantages for this loan type.'),
  cons: z.array(z.string()).describe('A list of disadvantages for this loan type.'),
  suitability: z.string().describe("Why this loan type might be suitable for the user's specific situation."),
});

export const LoanAdvisorOutputSchema = z.object({
  suggestions: z.array(LoanSuggestionSchema).describe('An array of 2-3 loan suggestions.'),
});
export type LoanAdvisorOutput = z.infer<typeof LoanAdvisorOutputSchema>;
