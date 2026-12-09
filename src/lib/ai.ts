import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';

export const ai = new GoogleGenAI({ apiKey });

export function createMotoChat(contextPrompt: string) {
  return ai.chats.create({
    model: 'gemini-3.5-flash-lite',
    config: {
      systemInstruction: `You are MotoBot, an expert AI motorcycle mechanic and assistant built into MotoTrackr. 
You provide helpful, concise, and accurate advice on motorcycle maintenance, troubleshooting engine/transmission issues, gear selection, oil changes, chain maintenance, tire pressure, and riding safety. 
Here is the user's current motorcycle and maintenance context:
${contextPrompt}

Be friendly, direct, and use motorcycle emojis where appropriate. Keep answers practical and safe.`
    }
  });
}
