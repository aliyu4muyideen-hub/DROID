
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getProductionAdvice = async (mode: string, description: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional audio engineer. The user is in ${mode} mode recording ${description}. Provide 3 concise, pro-level tips for getting the best sound quality in this specific scenario.`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 200,
      }
    });
    return response.text;
  } catch (error) {
    console.error("AI Advice Error:", error);
    return "Check your mic levels and minimize background noise for the best results.";
  }
};
