import { GoogleGenAI } from "@google/genai";
import { GameEvent } from "../types";

const API_KEY = process.env.API_KEY || '';

let ai: GoogleGenAI | null = null;
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
}

export const generateBattleCommentary = async (events: GameEvent[]): Promise<string> => {
  if (!ai) return "Battle analysis unavailable (No API Key).";
  if (events.length === 0) return "A quiet battle in the skies...";

  try {
    const eventSummary = events.slice(-10).map(e => `[${new Date(e.timestamp).toLocaleTimeString()}] ${e.message}`).join('\n');
    
    const prompt = `
      You are an excited, high-energy esports shoutcaster for a Kite Battle Royale game called "Sky Blade".
      Analyze these recent game events and give a short, 1-2 sentence spicy commentary reacting to the action.
      Focus on the kills and the intensity.
      
      Events:
      ${eventSummary}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "What a match!";
  } catch (error) {
    console.error("Gemini commentary failed:", error);
    return "The winds are shifting!";
  }
};

export const generateKiteLore = async (kiteName: string): Promise<string> => {
    if (!ai) return "A legendary kite forged in the winds of code.";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Write a one-sentence epic lore description for a battle kite named "${kiteName}". Keep it under 20 words.`,
        });
        return response.text || "Ready for battle.";
    } catch (e) {
        return "Ready for battle.";
    }
}
