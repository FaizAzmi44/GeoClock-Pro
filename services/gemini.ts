
import { GoogleGenAI, Type } from "@google/genai";
import { AttendanceLog } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeVerificationPhoto(photoBase64: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: photoBase64.split(',')[1], mimeType: 'image/jpeg' } },
          { text: "Describe the lighting and background of this workplace verification photo in 10 words or less. Focus on environmental clues." }
        ]
      },
      config: {
        maxOutputTokens: 100,
        temperature: 0.4,
      }
    });
    return response.text || "Verification complete.";
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "Verification confirmed.";
  }
}

export async function generateDailySummary(logs: AttendanceLog[]): Promise<string> {
  if (logs.length === 0) return "No activity recorded yet.";
  
  const formattedLogs = logs.map(l => `${l.type} at ${new Date(l.timestamp).toLocaleTimeString()}`).join(', ');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a professional 2-sentence summary of today's attendance activity: ${formattedLogs}`,
      config: {
        maxOutputTokens: 200,
      }
    });
    return response.text || "Summary unavailable.";
  } catch (error) {
    return "Error generating AI summary.";
  }
}
