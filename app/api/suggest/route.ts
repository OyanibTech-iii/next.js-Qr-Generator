import { NextResponse } from "next/server";
import OpenAI from "openai";

const system = `You are an assistant that helps craft great QR code contents.
Given a user's intent, propose a concise, high-utility text or URL to encode.
- Keep it under 160 characters when possible.
- If it's a URL, prefer https and human-friendly paths.
- Optionally include UTM parameters if marketing is implied.
- If the user provides nothing, suggest a portfolio link placeholder.`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const intent: string = (body?.intent ?? "").toString();

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey });
    const user = intent.trim().length
      ? `Intent: ${intent}`
      : "No intent given. Suggest a professional portfolio link placeholder.";

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.7,
      max_tokens: 120,
    });

    const suggestion = completion.choices?.[0]?.message?.content?.trim() || "";
    return NextResponse.json({ suggestion });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate suggestion" },
      { status: 500 }
    );
  }
}


