// POST localhost:3000/api/demo/blocking

import {generateText} from "ai"

import {createOpenAI} from "@ai-sdk/openai";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});




export async function POST() {
    const {text} = await generateText({
            model: openrouter("meta-llama/llama-3.1-8b-instruct"),
            prompt: "Write a short poem about the sea.",
            experimental_telemetry: {
              isEnabled: true,
              recordInputs: true,
              recordOutputs: true
            }
          });

    return Response.json({text});
}