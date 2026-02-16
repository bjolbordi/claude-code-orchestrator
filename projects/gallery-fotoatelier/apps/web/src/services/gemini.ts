import { GoogleGenAI, Type } from '@google/genai';
import type { AIInterpretation } from '@/types';

function getAI(): GoogleGenAI {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('VITE_GEMINI_API_KEY is not configured');
  }
  return new GoogleGenAI({ apiKey });
}

export async function analyzeArt(
  title: string,
  artist: string,
  description: string,
): Promise<AIInterpretation> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: `Analyze this artwork: "${title}" by ${artist}. Description: ${description}`,
    config: {
      systemInstruction:
        'You are a poetic art critic and philosopher. Provide an analysis in JSON format.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mood: { type: Type.STRING },
          philosophicalInsight: { type: Type.STRING },
          sonificationDescription: {
            type: Type.STRING,
            description:
              'Describe what this art would sound like as a musical soundscape.',
          },
        },
        required: [
          'mood',
          'philosophicalInsight',
          'sonificationDescription',
        ],
        propertyOrdering: [
          'mood',
          'philosophicalInsight',
          'sonificationDescription',
        ],
      },
    },
  });

  return JSON.parse(response.text || '{}') as AIInterpretation;
}

export async function generateArtImage(
  prompt: string,
): Promise<string | null> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: {
      parts: [
        {
          text: `High-end fine art photography: ${prompt}. Professional gallery quality, cinematic lighting.`,
        },
      ],
    },
  });

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  return null;
}
