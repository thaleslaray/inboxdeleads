import { GoogleGenAI, Type } from "@google/genai";
import { Priority } from "../types";
import { settingsService, SETTINGS_KEYS } from "./settingsService";

const modelId = "gemini-2.5-flash-preview";

export interface ClassificationResult {
  priority: Priority;
  confidence: number;
  reasoning: string;
}

// Simple heuristic classification
const classifyWithHeuristics = (message: string): ClassificationResult => {
  const lowerMessage = message.toLowerCase();

  const hotKeywords = ['urgente', 'orçamento', 'preço', 'demo', 'licença', 'comprar', 'contratar', 'fechar', 'aprovar', 'budget', 'urgent'];
  const coldKeywords = ['descadastrar', 'unsubscribe', 'spam', 'cancelar', 'não quero', 'ebook', 'download'];

  const hasHotKeyword = hotKeywords.some(kw => lowerMessage.includes(kw));
  const hasColdKeyword = coldKeywords.some(kw => lowerMessage.includes(kw));

  if (hasColdKeyword) {
    return { priority: Priority.COLD, confidence: 70, reasoning: 'Detected cold keywords in message' };
  }

  if (hasHotKeyword) {
    return { priority: Priority.HOT, confidence: 75, reasoning: 'Detected urgency/purchase intent keywords' };
  }

  return { priority: Priority.WARM, confidence: 60, reasoning: 'Default classification - requires manual review' };
};

export const classifyLeadMessage = async (
  name: string,
  company: string,
  message: string
): Promise<ClassificationResult> => {
  // Try to get API key from database settings
  let apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  try {
    const savedKey = await settingsService.get(SETTINGS_KEYS.GEMINI_API_KEY);
    if (savedKey) {
      apiKey = savedKey;
    }
  } catch (error) {
    console.warn('Could not fetch API key from settings:', error);
  }

  // If no API key, use heuristic classification
  if (!apiKey) {
    console.warn('Gemini AI not configured. Using heuristic classification.');
    return classifyWithHeuristics(message);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      Analyze the following inbound sales lead message.
      Lead Name: ${name}
      Company: ${company}
      Message: "${message}"

      Classify the priority based on purchase intent:
      - HOT: Urgent need, asking for pricing, demo request, budget approved, decision maker.
      - WARM: Asking technical questions, evaluating features, comparing competitors.
      - COLD: Downloading ebook, unsubscribing, generic inquiry, soliciting services.

      Provide a confidence score between 0 and 100.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            priority: {
              type: Type.STRING,
              enum: ["HOT", "WARM", "COLD"],
            },
            confidence: {
              type: Type.NUMBER,
            },
            reasoning: {
              type: Type.STRING,
            },
          },
          required: ["priority", "confidence", "reasoning"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");

    return {
      priority: result.priority as Priority,
      confidence: result.confidence || 0,
      reasoning: result.reasoning || "AI analysis",
    };
  } catch (error) {
    console.error("Gemini Classification Error:", error);
    return classifyWithHeuristics(message);
  }
};