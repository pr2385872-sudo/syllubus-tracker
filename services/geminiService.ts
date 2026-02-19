
import { GoogleGenAI, Type } from "@google/genai";
import { SyllabusData } from "../types";

export const extractSyllabusData = async (text: string): Promise<SyllabusData | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const prompt = `
    Analyze the following syllabus text and extract all important information into a structured JSON format.
    Focus on extracting:
    1. Course name and code.
    2. Instructor name if available.
    3. All assignments, exams, quizzes, and projects with their due dates (try to infer the year as the current or upcoming year) and weighting percentages.
    4. Weekly modules or key topics.

    Syllabus Text:
    ---
    ${text}
    ---
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            courseName: { type: Type.STRING },
            courseCode: { type: Type.STRING },
            instructorName: { type: Type.STRING },
            assignments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  dueDate: { type: Type.STRING, description: "ISO 8601 date string or common date format" },
                  weight: { type: Type.NUMBER, description: "Percentage of total grade" },
                  type: { type: Type.STRING, enum: ['assignment', 'exam', 'quiz', 'project', 'other'] },
                  description: { type: Type.STRING }
                },
                required: ["title", "dueDate", "type"]
              }
            },
            modules: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  week: { type: Type.NUMBER },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["title"]
              }
            }
          },
          required: ["courseName", "courseCode", "assignments"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return data as SyllabusData;
  } catch (error) {
    console.error("Error extracting syllabus data:", error);
    return null;
  }
};
