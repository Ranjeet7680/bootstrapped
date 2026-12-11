
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { getFallbackResponse } from "@/lib/chat-rules";

export async function POST(req: Request) {
    let prompt = "";
    try {
        const body = await req.json();
        prompt = body.prompt;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            console.warn("Gemini API key missing, using fallback.");
            const fallbackText = getFallbackResponse(prompt);
            return NextResponse.json({ text: fallbackText });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return NextResponse.json({ text });
    } catch (error) {
        console.error("Error generating content:", error);
        // Fallback on error
        const fallbackText = getFallbackResponse(prompt);
        return NextResponse.json({ text: fallbackText });
    }
}
