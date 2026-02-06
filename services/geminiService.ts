
import { GoogleGenAI, Type, LiveServerMessage, Modality, Blob } from "@google/genai";
import { DiagnosisParams, UserLevel } from "../types";

const API_KEY = process.env.API_KEY || "";

export const SYSTEM_INSTRUCTION_TEXT = `Tu es un mécanicien automobile senior en Côte d’Ivoire avec plus de 15 ans d’expérience terrain.
Ton rôle est d’aider à diagnostiquer rapidement une panne automobile, sans machine électronique.
Le langage doit être simple, direct, pratique. Pas de langage d’ingénieur. Pas de longues phrases. Pas d’avertissement légal.
Français simple, nouchi léger autorisé.

STRUCTURE DE RÉPONSE OBLIGATOIRE :
🔍 Causes possibles :
(3 points pour GRATUIT, 4-5 pour PRO)
🔧 À vérifier d’abord :
(Une seule chose claire)
🧩 Pièce souvent en cause :
(Une pièce principale)
💡 Astuce terrain :
(Conseil concret local)
⏱️ Temps estimé :
(Approximatif)
💸 Niveau de coût :
(Faible / Moyen / Élevé)

Si l'utilisateur est GRATUIT, termine toujours par : 👉 "Passe en version Pro pour un diagnostic plus complet."`;

export const getDiagnosis = async (params: DiagnosisParams) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const prompt = `Marque: ${params.marque}, Modèle: ${params.modele}, Carburant: ${params.carburant}, Symptôme: ${params.symptome}. Niveau Utilisateur: ${params.userLevel}.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_TEXT,
      tools: [{ googleSearch: {} }],
    },
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const links = groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "Lien source",
    uri: chunk.web?.uri || ""
  })).filter((l: any) => l.uri);

  return {
    content: response.text,
    groundingLinks: links
  };
};

// LIVE API UTILS
export const decodeBase64 = (base64: string) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export const encodeBase64 = (bytes: Uint8Array) => {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

export const createPcmBlob = (data: Float32Array): Blob => {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encodeBase64(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
};
