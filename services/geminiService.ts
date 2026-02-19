
import { GoogleGenAI } from "@google/genai";
import { Transaction, Product, Party } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getFinancialInsights(
  transactions: Transaction[], 
  products: Product[], 
  parties: Party[]
) {
  try {
    const context = `
      Transactions: ${JSON.stringify(transactions)}
      Products: ${JSON.stringify(products)}
      Parties: ${JSON.stringify(parties)}
    `;

    const prompt = `Analyze this chemical trading business data. Provide:
    1. A summary of financial health.
    2. Identification of parties with high outstanding dues.
    3. Reorder suggestions or trends.
    Keep the tone professional and concise. Format as Markdown.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt + "\n\nData Context: " + context,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Unable to generate insights at this moment.";
  }
}
