import { GoogleGenAI, Tool, Type } from "@google/genai";
import { ChatMessage, AdviceData } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const getWellnessAdvice = async (history: ChatMessage[], currentMessage: string) => {
  try {
    const model = 'gemini-2.5-flash';
    
    const prompt = `You are a gentle, supportive health and wellness assistant called Verdant. 
    Your tone is calming, positive, and trustworthy.
    Answer the user's health questions safely. 
    ALWAYS include a disclaimer that you are an AI and not a doctor.
    
    User History:
    ${history.map(h => `${h.role}: ${h.text}`).join('\n')}
    
    User: ${currentMessage}
    Model:`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: "You are a helpful wellness assistant. Be concise.",
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Wellness Advice Error:", error);
    return "I'm having trouble connecting to my knowledge base right now. Please try again later.";
  }
};

export const analyzeSymptoms = async (symptoms: string, userProfileContext: string): Promise<AdviceData | null> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
    Context about user: ${userProfileContext}
    The user is experiencing these symptoms: "${symptoms}".
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: "You are a medical assistant helper. Provide safe advice. Always recommend seeing a doctor if unsure.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            potentialCauses: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of possible common causes."
            },
            remedies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  method: { type: Type.STRING },
                  explanation: { type: Type.STRING }
                }
              },
              description: "Safe home remedies or suggestions."
            },
            redFlags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Signs that the user should see a doctor immediately."
            }
          }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as AdviceData;
    }
    return null;
  } catch (error) {
    console.error("Gemini Symptom Analysis Error:", error);
    return null;
  }
};

export const findLocalDoctors = async (query: string, location?: {lat: number, lng: number}) => {
  try {
    const model = 'gemini-2.5-flash';
    
    const tools: Tool[] = [{googleMaps: {}}];
    let retrievalConfig = undefined;

    if (location) {
        retrievalConfig = {
            latLng: {
                latitude: location.lat,
                longitude: location.lng
            }
        };
    }

    const response = await ai.models.generateContent({
      model,
      contents: `Find 5 ${query} near the user's location. Give me a list.`,
      config: {
        tools,
        toolConfig: retrievalConfig ? { retrievalConfig } : undefined
      }
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    return {
      text: response.text,
      groundingChunks
    };
  } catch (error) {
    console.error("Gemini Doctor Search Error:", error);
    return { text: "I was unable to search for doctors at this moment.", groundingChunks: [] };
  }
};