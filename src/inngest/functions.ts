// import { generateText } from "ai";
// import { inngest } from "./client";
// import { google } from "@ai-sdk/google";
// import { openai } from '@ai-sdk/openai';

// import { vercel } from '@ai-sdk/vercel';





// export const demoGenerate = inngest.createFunction(
//   { id: "demo-generate" },
//   { event: "demo/generate" },
//   async ({ step }) => {
//     await step.run("generate-text", async() => {
// const { text } = await generateText({
//     model: "openrouter/meta-llama/llama-3.1-8b-instruct:free",
//     prompt:"Write a short poem about the sea.",
//     headers: {
//       "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
//     },
//   });
//        return text;
//     } );
   
//   },
// );
import { generateText } from "ai";
import {createOpenAI} from "@ai-sdk/openai";
import { inngest } from "./client";

// Create a custom provider pointing to OpenRouter
const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const demoGenerate = inngest.createFunction(
  { id: "demo-generate" },
  { event: "demo/generate" },
  async ({ step }) => {
    return await step.run("generate-text", async () => {
      const { text } = await generateText({
        model: openrouter("meta-llama/llama-3.1-8b-instruct"),
        prompt: "Write a short poem about the sea.",
      });
      return text;
    });
  }
);