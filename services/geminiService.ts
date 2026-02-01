import { GoogleGenAI, Type } from "@google/genai";
import { Priority } from "../types";

// Note: In a real app, never expose keys in client-side code. 
// This is for demonstration using the injected environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelId = "gemini-2.5-flash-preview";

export interface ClassificationResult {
  priority: Priority;
  confidence: number;
  reasoning: string;
}

export const classifyLeadMessage = async (
  name: string,
  company: string,
  message: string
): Promise<ClassificationResult> => {
  try {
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
    // Fallback
    return {
      priority: Priority.WARM,
      confidence: 50,
      reasoning: "Error connecting to AI service, manual review required.",
    };
  }
};