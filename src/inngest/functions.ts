// // import { generateText } from "ai";
// // import { inngest } from "./client";
// // import { google } from "@ai-sdk/google";
// // import { openai } from '@ai-sdk/openai';

// // import { vercel } from '@ai-sdk/vercel';





// // export const demoGenerate = inngest.createFunction(
// //   { id: "demo-generate" },
// //   { event: "demo/generate" },
// //   async ({ step }) => {
// //     await step.run("generate-text", async() => {
// // const { text } = await generateText({
// //     model: "openrouter/meta-llama/llama-3.1-8b-instruct:free",
// //     prompt:"Write a short poem about the sea.",
// //     headers: {
// //       "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
// //     },
// //   });
// //        return text;
// //     } );
   
// //   },
// // );

// import { generateText } from "ai";
// import {createOpenAI} from "@ai-sdk/openai";
// import { inngest } from "./client";
// import { firecrawl } from "@/lib/firecrawl";

// const URL_REGEX = /https?:\/\/[^\s]+/g;

// // Create a custom provider pointing to OpenRouter
// const openrouter = createOpenAI({
//   baseURL: "https://openrouter.ai/api/v1",
//   apiKey: process.env.OPENROUTER_API_KEY,
// });

// export const demoGenerate = inngest.createFunction(
//   { id: "demo-generate" },
//   { event: "demo/generate" },
//   async ({ event,step }) => {

//     const {prompt}  = event.data as {prompt: string};

//     const urls = await step.run("extract-urls", async () => {
//      return prompt.match(URL_REGEX) || [];
//     });

//     const scrappedContents = await step.run("scrape-urls", async () => {
//       const results = await Promise.all(
//         urls.map(async (url) => {
//           const result = await firecrawl.scrape(url!, 
//             {
//               formats : ["markdown"]
//             }
//           );
//           return result.markdown ?? null;
//         })
//       )
//     return results.filter(Boolean).join("\n\n")
//     })

//     const finalPrompt = scrappedContents ? `Content:\n${scrappedContents}\n\nQuestion: ${prompt}` : prompt;

//     return await step.run("generate-text", async () => {
//       const { text } = await generateText({
//         model: openrouter("meta-llama/llama-3.1-8b-instruct"),
//         prompt: finalPrompt,
//         experimental_telemetry: {
//           isEnabled: true,
//           recordInputs: true,
//           recordOutputs: true
//         }
//       });
//       return text;
//     });
//   }
// ); 

// export const demoError = inngest.createFunction(
//   {id: "demo-error"},
//   {event: "demo/error"}, 
//   async ({step}) => {
//     await step.run("fail", async () => {
//       throw new Error("Inngest error: background job failed!");
//     })
//   }
// )

import { assistantOnboarding } from "./assistant-onboarding";

export const functions = [
  assistantOnboarding,
];
