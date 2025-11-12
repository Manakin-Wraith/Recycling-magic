import { GoogleGenAI, Type } from "@google/genai";
import { type RecyclingInfo } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const recyclingInfoSchema = {
  type: Type.OBJECT,
  properties: {
    itemName: {
      type: Type.STRING,
      description: 'The name of the identified item (e.g., "Plastic Water Bottle", "Aluminum Can").',
    },
    material: {
      type: Type.STRING,
      description: 'The primary material of the item (e.g., "PET Plastic #1", "Aluminum", "Glass").',
    },
    recyclable: {
      type: Type.BOOLEAN,
      description: 'True if the item is generally recyclable, false otherwise.',
    },
    instructions: {
      type: Type.STRING,
      description: 'Detailed instructions for recycling or disposal. Should be 2-3 sentences max and easy to understand.',
    },
    notes: {
      type: Type.STRING,
      description: 'Optional additional notes, like "Ensure the item is empty and clean." or "Remove cap before recycling."',
    },
  },
  required: ['itemName', 'material', 'recyclable', 'instructions'],
};

export async function getRecyclingInstructions(imageBase64: string): Promise<RecyclingInfo> {
  const imagePart = {
    inlineData: {
      data: imageBase64,
      mimeType: 'image/jpeg',
    },
  };

  const textPart = {
    text: `You are an expert in waste management and recycling. Identify the primary object in this image and provide clear, concise recycling instructions for it based on common US recycling guidelines. If the item is not recyclable, explain why and suggest the proper disposal method. Be friendly and encouraging. Format your response as a JSON object.`
  };
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: recyclingInfoSchema
      }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error.message.includes("API key not valid")) {
       throw new Error("The API key is invalid. Please check your configuration.");
    }
    throw new Error("Failed to get recycling instructions from AI model.");
  }
}
