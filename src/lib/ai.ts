import OpenAI from "openai";

export const ai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export const AI_MODEL = "llama-3.3-70b-versatile";

export type YesNo = "YES" | "NO";

export async function askYesNo(prompt: string): Promise<YesNo> {
  const completion = await ai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      {
        role: "system",
        content:
          "You are a binary decision classifier. Answer with exactly one word: YES or NO. No punctuation, no explanation, no extra text.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0,
    max_tokens: 4,
  });

  const raw =
    completion.choices[0]?.message?.content?.trim().toUpperCase() ?? "";

  if (raw.startsWith("YES")) return "YES";
  if (raw.startsWith("NO")) return "NO";

  throw new Error(`Model returned an invalid answer: "${raw}"`);
}
