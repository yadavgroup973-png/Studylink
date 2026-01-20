
import { GoogleGenAI, Type } from "@google/genai";
import { StudySession, Contact, Message } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStudyReport = async (sessions: StudySession[], parentName: string) => {
  const summary = sessions.map(s => `- ${s.mode} Study on ${s.subject}: ${Math.floor(s.duration / 60)} mins`).join('\n');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Write a reassuring and formal update message to a parent named ${parentName} regarding their child's study progress. The child has completed the following sessions today:\n${summary}\nKeep it encouraging and brief.`,
    config: {
      systemInstruction: "You are a helpful academic assistant helping students communicate their progress to their parents.",
    },
  });

  return response.text;
};

export const suggestSchedule = async (goals: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Create a professional study schedule for a student with these goals: "${goals}". Format it as a JSON array of objects with keys: "time", "task".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            time: { type: Type.STRING },
            task: { type: Type.STRING }
          },
          required: ["time", "task"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]") as { time: string, task: string }[];
  } catch (e) {
    console.error("Failed to parse AI schedule", e);
    return [];
  }
};

export const solveDoubt = async (question: string, subject: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Subject: ${subject}\nQuestion: ${question}\n\nPlease provide a clear, step-by-step explanation. If it's a math problem, show the working. If it's a concept, use analogies. Keep it professional yet student-friendly.`,
    config: {
      systemInstruction: "You are a world-class academic tutor. You specialize in breaking down complex topics into simple, understandable pieces.",
      thinkingConfig: { thinkingBudget: 2000 }
    },
  });
  return response.text;
};

export const getSimulatedChatResponse = async (contact: Contact, userMessage: string, history: Message[]) => {
  const chatHistory = history.map(m => `${m.isMe ? 'Student' : contact.name}: ${m.text}`).join('\n');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are ${contact.name}, who is a ${contact.role} to the student. 
    Current chat history:\n${chatHistory}\n
    Student just said: "${userMessage}"
    
    Respond in a way that fits your role. If you are a parent, be encouraging but firm about studying. If you are a friend, be supportive and maybe a bit casual. Keep the response short (1-2 sentences).`,
  });
  return response.text;
};
