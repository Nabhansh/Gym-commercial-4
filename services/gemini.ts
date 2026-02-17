import { GoogleGenAI, Type, Modality, Chat } from "@google/genai";
import { TEXT_MODEL, IMAGE_MODEL, TTS_MODEL, CHAT_MODEL } from "../constants";
import { StoryData } from "../types";
import { decodeBase64, decodeAudioData } from "./audioUtils";

const apiKey = process.env.API_KEY || '';

// Initialize outside of functions to avoid recreating repeatedly, but assumes key is present.
const getAI = () => new GoogleGenAI({ apiKey });

let chatSession: Chat | null = null;

export async function createChatSession(location?: { latitude: number, longitude: number }) {
  const ai = getAI();
  const config: any = {
    tools: [{ googleSearch: {} }],
    systemInstruction: "You are a helpful assistant for the Dynamic Gym Store. You can help users find products, give fitness advice, and locate gyms or health food stores nearby using Google Search."
  };

  if (location) {
    config.systemInstruction += ` The user's approximate location is latitude ${location.latitude.toFixed(4)}, longitude ${location.longitude.toFixed(4)}. Use this to give location-relevant answers.`;
  }

  chatSession = ai.chats.create({
    model: CHAT_MODEL,
    config: config
  });
  return chatSession;
}

export async function sendChatMessage(message: string, location?: { latitude: number, longitude: number }) {
  if (!chatSession) {
    await createChatSession(location);
  }

  // Update toolConfig if location changed or wasn't set (though chats usually persist config, 
  // currently dynamic toolConfig update in existing chat might vary, but for this demo 
  // we assume simple flow or recreate if needed. Here we just use the existing session).
  
  // Note: Deep updates to session config aren't always exposed in the SDK directly 
  // after creation for every property, but for a simple demo we trust the initial config 
  // or just proceed. If location is critical and changed, we might want to recreate the session.
  
  if (!chatSession) throw new Error("Chat session failed to initialize");

  const response = await chatSession.sendMessage({ message });
  
  // Extract grounding metadata
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const groundingLinks = groundingChunks
    .map((chunk: any) => {
      if (chunk.web?.uri && chunk.web?.title) {
        return { title: chunk.web.title, uri: chunk.web.uri };
      }
      if (chunk.maps?.uri && chunk.maps?.title) {
        return { title: chunk.maps.title, uri: chunk.maps.uri }; // Handle Maps specific chunks if structured this way
      }
      // Fallback for maps grounding chunks which might be structured differently
      // Based on documentation: "groundingChunks.maps.uri"
      if (chunk.maps) {
        // Sometimes title might be in source, or just use a generic name if missing
        return { 
           title: chunk.maps.title || 'View on Google Maps', 
           uri: chunk.maps.uri 
        };
      }
      return null;
    })
    .filter((link: any) => link !== null);

  return {
    text: response.text,
    groundingLinks
  };
}

/**
 * Generates the story text and image prompt.
 */
export async function generateStoryText(topic: string, mood: string): Promise<StoryData> {
  const ai = getAI();
  const prompt = `Write a short, engaging story about "${topic}". The mood should be ${mood}. 
  The story should be around 200-300 words.
  Also provide a detailed, artistic image generation prompt that captures the essence of the story for a cover image.`;

  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          imagePrompt: { type: Type.STRING },
        },
        required: ["title", "content", "imagePrompt"],
      },
    },
  });

  if (!response.text) {
    throw new Error("No text returned from Gemini");
  }

  try {
    return JSON.parse(response.text) as StoryData;
  } catch (e) {
    console.error("Failed to parse JSON", response.text);
    throw new Error("Failed to parse generated story");
  }
}

/**
 * Generates an image based on the prompt.
 */
export async function generateIllustration(prompt: string): Promise<string> {
  const ai = getAI();
  const finalPrompt = `Digital art, high quality, atmospheric, ${prompt}`;
  
  const response = await ai.models.generateContent({
    model: IMAGE_MODEL,
    contents: {
      parts: [{ text: finalPrompt }],
    },
    config: {
        // gemini-2.5-flash-image does not support responseMimeType
    }
  });

  // Extract image
  // It might be in inlineData
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data found in response");
}

/**
 * Generates speech from text.
 */
export async function generateSpeech(text: string, voiceName: string): Promise<AudioBuffer> {
  const ai = getAI();
  
  const response = await ai.models.generateContent({
    model: TTS_MODEL,
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!base64Audio) {
    throw new Error("No audio data returned");
  }

  // Decode
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioBuffer = await decodeAudioData(
    decodeBase64(base64Audio),
    audioContext,
    24000,
    1
  );

  return audioBuffer;
}