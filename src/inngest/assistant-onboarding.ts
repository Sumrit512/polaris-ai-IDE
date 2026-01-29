// let's skip this for now, let's make the ai assistant hardcoded, it should ask all the relevant onboarding questions, and give options for them if applicable, like for the Course and all, when it gives options for that

import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { inngest } from "./client";
import { buildSystemPrompt } from "@/lib/assistantPrompts";
import { EXTRACTION_PROMPT } from "@/lib/extractProfile";

/* ----------------------------- */
/* OpenRouter provider */
/* ----------------------------- */

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

/* ----------------------------- */
/* Helpers */
/* ----------------------------- */

function historyToPrompt(
  systemPrompt: string,
  history: { role: "user" | "assistant"; content: string }[],
  message: string
) {
  const formattedHistory = history
    .map((m) => `${m.role === "assistant" ? "AI" : "User"}: ${m.content}`)
    .join("\n");

  return `
${systemPrompt}

Conversation so far:
${formattedHistory}

User: ${message}

AI:
`;
}

/* ----------------------------- */
/* Inngest function */
/* ----------------------------- */

export const assistantOnboarding = inngest.createFunction(
  { id: "assistant-onboarding" },
  { event: "assistant/onboarding" },

  async ({ event, step }) => {
    const { message, profile, history, missing } = event.data as {
      message: string;
      profile: any;
      history: { role: "user" | "assistant"; content: string }[];
      missing: string[];
    };

    /* ------------------ */
    /* 1. Extract profile data */
    /* ------------------ */

    const extracted = await step.run("extract-profile-data", async () => {
      const extractionPrompt =
        typeof EXTRACTION_PROMPT === "string"
          ? EXTRACTION_PROMPT
          : JSON.stringify(EXTRACTION_PROMPT);

 const { text } = await generateText({
  model: openrouter("meta-llama/llama-3.1-8b-instruct"),
  prompt: `${EXTRACTION_PROMPT}\n\nUser message:\n${message}`,
  maxTokens: 300,
} as any);



      try {
        return JSON.parse(text);
      } catch {
        return {};
      }
    });

    /* ------------------ */
    /* 2. Generate next counsellor reply */
    /* ------------------ */

const reply = await step.run("generate-next-question", async () => {

  const rawSystemPrompt = buildSystemPrompt(profile, missing);

  const systemPrompt =
    typeof rawSystemPrompt === "string"
      ? rawSystemPrompt
      : JSON.stringify(rawSystemPrompt);

  const finalPrompt = historyToPrompt(systemPrompt, history, message);

  const { text } = await generateText({
      model: openrouter("meta-llama/llama-3.1-8b-instruct"),
    prompt: finalPrompt,
  });

  return text;
});


    return {
      extracted,
      reply,
    };
  }
);
