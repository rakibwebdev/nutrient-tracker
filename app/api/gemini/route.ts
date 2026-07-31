// app/api/gemini/route.ts
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

// Initialize the SDK with the server-only env variable
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json();

        // Basic input validation
        if (!prompt || typeof prompt !== "string") {
            return NextResponse.json(
                { error: "Prompt string is required" },
                { status: 400 },
            );
        }

        // Call the Gemini API on the server
        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: prompt,
        });

        return NextResponse.json({ text: response.text });
    } catch (error) {
        console.error("Gemini API Error:", error);
        return NextResponse.json(
            { error: "Failed to generate response" },
            { status: 500 },
        );
    }
}
