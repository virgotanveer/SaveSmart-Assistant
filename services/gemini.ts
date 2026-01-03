
import { GoogleGenAI } from "@google/genai";
import { Expense } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSavingInsights = async (expenses: Expense[]) => {
  const summary = expenses.map(e => ({
    name: e.name,
    amount: e.amount,
    type: e.type,
    paid: e.paidAmount,
    budget: e.allocatedBudget
  }));

  const prompt = `
    Based on the following budget data, give me 3 actionable tips to increase savings this month.
    Focus on varying expenses (non-liabilities). Keep the response brief and encouraging.
    Data: ${JSON.stringify(summary)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a professional financial advisor specializing in frugality and smart saving. Use bullet points.",
        temperature: 0.7
      }
    });

    return response.text || "Unable to generate insights at the moment. Keep tracking your spending!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Start tracking more varying expenses to get personalized AI saving tips.";
  }
};
