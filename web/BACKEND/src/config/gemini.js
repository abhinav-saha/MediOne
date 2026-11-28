import { GoogleGenAI } from "@google/genai";

let geminiClient;

export function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) {
    const error = new Error("Gemini is not configured. Add GEMINI_API_KEY to BACKEND/.env.");
    error.status = 503;
    throw error;
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  return geminiClient;
}

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
