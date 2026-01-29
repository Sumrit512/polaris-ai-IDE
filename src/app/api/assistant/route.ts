import { NextResponse } from "next/server";
import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { buildSystemPrompt } from "@/lib/assistantPrompts";
import { EXTRACTION_PROMPT } from "@/lib/extractProfile";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
});

/* -------------------------- */
/* Safety helpers */
/* -------------------------- */

function cleanHistory(history: any[]): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(history)) return [];

  return history
    .filter(m => m && typeof m.content === "string")
    .map(m => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: String(m.content),
    }));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const message = String(body.message || "");
    const profile = body.profile || {};
    const missing = Array.isArray(body.missing) ? body.missing : [];
    const history = cleanHistory(body.history || []);

    /* ------------------ */
    /* 1. Extract fields */
    /* ------------------ */

    const extraction = await generateText({
        model: openrouter("meta-llama/llama-3.1-8b-instruct"),
      prompt: `${EXTRACTION_PROMPT}\n\nUser message:\n${message}`
    });

    let extracted = {};
    try {
      extracted = JSON.parse(extraction.text);
    } catch {
      extracted = {};
    }

    /* ------------------ */
    /* 2. Generate reply */
    /* ------------------ */

    const systemPrompt = String(buildSystemPrompt(profile, missing));

    const replyResult = await generateText({
       model: openrouter("meta-llama/llama-3.1-8b-instruct"),
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: message },
      ]
    });

    return NextResponse.json({
      extracted,
      reply: replyResult.text,
    });
  } catch (err) {
    console.error("❌ Assistant API error:", err);

    return NextResponse.json(
      {
        extracted: {},
        reply: "I had trouble understanding that. Could you please repeat?",
      },
      { status: 500 }
    );
  }
}
