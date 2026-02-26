import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getChatResponse(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
  try {
    const model = ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        ...history.map(h => ({ role: h.role, parts: h.parts })),
        { role: "user", parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: "You are MKULIMA AI, a helpful agricultural assistant for Kenyan farmers. Provide advice on soil health, pest control, planting seasons (specifically for Kenya), and market trends. Keep responses concise, practical, and empathetic. Use Kenyan context (e.g., mention specific regions like Nakuru, Rift Valley, etc., when relevant).",
      }
    });
    
    const response = await model;
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I'm having trouble connecting to my agricultural database. Please try again in a moment.";
  }
}

export async function diagnoseCrop(imageData: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: {
        parts: [
          { inlineData: { data: imageData.split(',')[1], mimeType: "image/jpeg" } },
          { text: "Identify any pests, diseases, or nutrient deficiencies in this crop image. Provide a diagnosis and recommended organic and chemical treatments suitable for a Kenyan farmer." }
        ]
      }
    });
    
    return response.text;
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "I couldn't analyze the image. Please ensure it's a clear photo of the affected plant part.";
  }
}
