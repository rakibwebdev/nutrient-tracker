// app/api/gemini/route.ts
import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        const { prompt } = await req.json();

        if (!prompt || typeof prompt !== "string") {
            return NextResponse.json(
                { error: "Valid prompt string is required" },
                { status: 400 },
            );
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: `Analyze the nutritional content for: "${prompt}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        foodName: { type: Type.STRING },
                        grams: { type: Type.NUMBER },
                        cal: { type: Type.NUMBER },
                        pro: { type: Type.NUMBER },
                        fib: { type: Type.NUMBER },
                        a: { type: Type.NUMBER },
                        c: { type: Type.NUMBER },
                        d: { type: Type.NUMBER },
                        e: { type: Type.NUMBER },
                        k: { type: Type.NUMBER },
                        b1: { type: Type.NUMBER },
                        b2: { type: Type.NUMBER },
                        b3: { type: Type.NUMBER },
                        b6: { type: Type.NUMBER },
                        b9: { type: Type.NUMBER },
                        b12: { type: Type.NUMBER },
                        fe: { type: Type.NUMBER },
                        ca: { type: Type.NUMBER },
                        mg: { type: Type.NUMBER },
                        k_min: { type: Type.NUMBER },
                        na: { type: Type.NUMBER },
                        zn: { type: Type.NUMBER },
                        sug: { type: Type.NUMBER },
                    },
                    required: ["foodName", "cal", "pro", "fib"],
                },
            },
        });

        // Guard against unexpectedly large model outputs which can exhaust memory
        const maxText = 100_000; // characters
        if (response.text && response.text.length > maxText) {
            console.error(
                "Gemini response too large, length:",
                response.text.length,
            );
            return NextResponse.json(
                { error: "Gemini response too large" },
                { status: 500 },
            );
        }

        return NextResponse.json({ text: response.text });
    } catch (error) {
        console.error("Gemini API Error:", error);
        return NextResponse.json(
            { error: "Gemini request failed" },
            { status: 500 },
        );
    }
}
