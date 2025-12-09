import { GoogleGenAI } from "@google/genai";

// Use gemini-2.5-flash for text tasks as per guidance
const MODEL_NAME = 'gemini-2.5-flash';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("Gemini API Key is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

const callGemini = async (prompt: string): Promise<string> => {
  const ai = getClient();
  if (!ai) return "Stay blessed!";

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        maxOutputTokens: 200,
        temperature: 0.7,
      }
    });
    
    return response.text || "Keep going!";
  } catch (error) {
    console.error('Gemini API error:', error);
    return 'You are doing great!'; // Fallback
  }
};

export const generateEncouragement = async (username: string, streak: number): Promise<string> => {
  const prompt = `Generate a short, encouraging message (1 sentence, max 15 words) for ${username} who has a ${streak}-day streak memorizing Bible verses. Be warm and motivational. No emojis.`;
  return await callGemini(prompt);
};

export const generateVisualization = async (reference: string, text: string): Promise<string> => {
  const prompt = `Create a vivid, memorable visual scene description (2-3 sentences, under 50 words) to help memorize ${reference}: "${text}". Focus on concrete imagery, colors, and emotional connections.`;
  return await callGemini(prompt);
};

// Caching System
const CACHE_KEY = 'lumina_viz_cache';

export const loadVisualizationCache = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  } catch {
    return {};
  }
};

export const cacheVisualization = (verseId: string, visualization: string) => {
  const cache = loadVisualizationCache();
  cache[verseId] = visualization;
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
};

export const getCachedVisualization = (verseId: string): string | null => {
  const cache = loadVisualizationCache();
  return cache[verseId] || null;
};