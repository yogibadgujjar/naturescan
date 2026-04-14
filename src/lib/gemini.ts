import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisResult {
  hasAnimals: boolean;
  hasFruits: boolean;
  animals: string[];
  fruits: string[];
  description: string;
}

export async function analyzeImage(base64Image: string, mimeType: string): Promise<AnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this image and identify if there are any animals or fruits. 
  Return the results in a structured JSON format.
  Include a brief description of what you see.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          hasAnimals: { type: Type.BOOLEAN },
          hasFruits: { type: Type.BOOLEAN },
          animals: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          fruits: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          description: { type: Type.STRING }
        },
        required: ["hasAnimals", "hasFruits", "animals", "fruits", "description"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from AI");
  }

  return JSON.parse(text) as AnalysisResult;
}
