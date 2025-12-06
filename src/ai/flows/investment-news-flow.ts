'use server';
/**
 * @fileOverview A flow for analyzing investment news.
 *
 * - analyzeInvestmentNews - Fetches and analyzes news for a user's investment portfolio.
 * - InvestmentNewsInput - Input type for the flow.
 * - InvestmentNewsOutput - Return type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';


/**
 * Searches for news about a given investment query.
 * In a real application, this function would call a live news API.
 * @param query The stock or fund name to search for.
 * @returns A list of news headlines.
 */
async function searchNewsAPI(query: string): Promise<string[]> {
    console.log(`Searching for news about: ${query}`);
    //
    // TODO: Replace this with a call to a real news API.
    // Example using a hypothetical news API:
    //
    // const NEWS_API_KEY = process.env.NEWS_API_KEY;
    // if (!NEWS_API_KEY) {
    //     console.warn("NEWS_API_KEY is not set. Using mock data.");
    //     return [`No live news API key. Market trends for "${query}" remain stable.`];
    // }
    //
    // const url = `https://api.news-provider.com/v2/everything?q=${encodeURIComponent(query)}&apiKey=${NEWS_API_KEY}`;
    // try {
    //     const response = await fetch(url);
    //     if (!response.ok) {
    //         throw new Error(`News API request failed with status ${response.status}`);
    //     }
    //     const data = await response.json();
    //     // Assuming the API returns an array of articles with a 'title' property.
    //     return data.articles.map((article: any) => article.title).slice(0, 5); // Return top 5 headlines
    // } catch (error) {
    //     console.error("Failed to fetch news from API:", error);
    //     return [`Could not fetch real-time news for "${query}".`];
    // }
    
    // Using mock data as a fallback.
    const MOCK_NEWS_DB: Record<string, string[]> = {
        'Reliance Industries': [
          "Reliance announces record profits in its telecom division, stock jumps 5%.",
          "New green energy initiative launched by Reliance, analysts are optimistic."
        ],
        'Tata Motors': [
          "Tata Motors reveals new EV model, set to compete with Tesla in the Indian market.",
          "Chip shortage continues to impact Tata's production lines, causing slight stock dip."
        ],
        'HDFC Bank': [
          "RBI increases interest rates, potentially boosting HDFC Bank's net interest margins.",
          "HDFC Bank reports a 15% increase in digital transactions for the last quarter."
        ],
        'Parag Parikh Flexi Cap': [
          "Fund manager of Parag Parikh Flexi Cap discusses their bullish stance on US tech stocks.",
          "The fund's AUM has grown by 10% in the last month due to strong inflows."
        ],
        'UTI Nifty 50 Index Fund': [
          "Nifty 50 hits an all-time high, benefiting all index funds tracking it.",
          "SEBI introduces new regulations for index fund expense ratios, which might slightly impact returns."
        ]
    };
    
    const lowerQuery = query.toLowerCase();
    for (const key in MOCK_NEWS_DB) {
      if (key.toLowerCase().includes(lowerQuery)) {
          return MOCK_NEWS_DB[key];
      }
    }
    return [`No specific news found for "${query}". Market trends remain stable.`];
}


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
      // The tool now calls our API search function.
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
