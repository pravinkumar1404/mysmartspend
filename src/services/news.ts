/**
 * @fileoverview Service for fetching news from a third-party API.
 */

/**
 * Searches for news about a given investment query.
 * This is where a developer would integrate a real news API.
 * 
 * @param query The stock or fund name to search for.
 * @returns A list of news headlines.
 */
export async function searchNewsAPI(query: string): Promise<string[]> {
    console.log(`Searching for news about: ${query}`);
    
    // Developer: Replace this with a call to a real news API.
    // 1. Make sure NEWS_API_KEY is set in your .env file.
    // 2. Uncomment and adapt the fetch call below for your chosen API provider.

    const NEWS_API_KEY = process.env.NEWS_API_KEY;
    if (!NEWS_API_KEY) {
        console.warn("NEWS_API_KEY is not set. Using mock data as a fallback.");
        return getMockNews(query);
    }
    
    // Example using a hypothetical news provider (e.g., NewsAPI.org)
    // const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&apiKey=${NEWS_API_KEY}`;
    // try {
    //     const response = await fetch(url);
    //     if (!response.ok) {
    //         throw new Error(`News API request failed with status ${response.status}`);
    //     }
    //     const data = await response.json();
    //     // Assuming the API returns an array of articles with a 'title' property.
    //     return data.articles.map((article: any) => article.title).slice(0, 5); // Return top 5 headlines
    // } catch (error) {
    //     console.error("Failed to fetch news from live API:", error);
    //     return [`Could not fetch real-time news for "${query}". Please check the API configuration.`];
    // }

    // Fallback to mock data if the API call is commented out.
    return getMockNews(query);
}

/**
 * Provides mock news data for development purposes.
 * @param query The investment query.
 * @returns An array of mock news headlines.
 */
function getMockNews(query: string): string[] {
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
