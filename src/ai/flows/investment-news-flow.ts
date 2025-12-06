'use server';
/**
 * @fileOverview A flow for analyzing investment news.
 *
 * - analyzeInvestmentNews - Fetches and analyzes news for a user's investment portfolio.
 * - InvestmentNewsInput - Input type for the flow.
 * - InvestmentNewsOutput - Return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { searchNewsAPI } from '@/services/news';
import { z } from 'genkit';

// Define a tool for the AI to use to search for news.
const searchNewsTool = ai.defineTool(
    {
      name: 'searchInvestmentNews',
      description: 'Search for recent news articles about a specific stock or mutual fund.',
      inputSchema: z.object({
        query: z.string().describe('The name of the investment to search news for (e.g., "Reliance Industries").'),
      }),
      outputSchema: z.array(z.string()).describe('A list of recent news headlines.'),
    },
    async ({ query }) => {
      // The tool now calls our centralized API service function.
      return searchNewsAPI(query);
    }
  );


const InvestmentSchema = z.object({
    id: z.string(),
    name: z.string(),
    type: z.enum(['Equity', 'Mutual Fund']),
    quantity: z.number(),
    purchasePrice: z.number(),
    currentPrice: z.number(),
});

const InvestmentNewsInputSchema = z.object({
  investments: z.array(InvestmentSchema).describe("An array of the user's investments."),
});
export type InvestmentNewsInput = z.infer<typeof InvestmentNewsInputSchema>;

const InvestmentInsightSchema = z.object({
    investmentName: z.string().describe("The name of the investment the insight pertains to."),
    newsSummary: z.string().describe("A one-sentence summary of the most important news found."),
    potentialImpact: z.string().describe("A brief analysis of the potential positive or negative impact on the investment.")
});

const InvestmentNewsOutputSchema = z.object({
  insights: z.array(InvestmentInsightSchema).describe("An array of news insights for the user's investments."),
});
export type InvestmentNewsOutput = z.infer<typeof InvestmentNewsOutputSchema>;


export async function analyzeInvestmentNews(input: InvestmentNewsInput): Promise<InvestmentNewsOutput> {
  return investmentNewsFlow(input);
}


const prompt = ai.definePrompt({
    name: 'investmentNewsPrompt',
    input: { schema: z.object({ portfolio: z.string() }) },
    output: { schema: InvestmentNewsOutputSchema },
    tools: [searchNewsTool],
    prompt: `You are a financial news analyst AI. Your task is to analyze a user's investment portfolio, find relevant news for each holding, and provide a summary of the potential impact.

    For each investment in the user's portfolio, you MUST use the 'searchInvestmentNews' tool to find recent news.
    
    After getting the news, synthesize the information into a brief, easy-to-understand summary and assess the potential impact.
    
    USER'S PORTFOLIO:
    {{{portfolio}}}
    
    Generate one insight for each investment provided. Focus on the most impactful piece of news if multiple headlines are returned.
    
    Output your response in the required JSON format.`
});

const investmentNewsFlow = ai.defineFlow(
  {
    name: 'investmentNewsFlow',
    inputSchema: InvestmentNewsInputSchema,
    outputSchema: InvestmentNewsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt({
        portfolio: JSON.stringify(input.investments),
      });
    return output!;
  }
);
