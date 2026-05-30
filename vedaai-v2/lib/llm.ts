import Groq from "groq-sdk";
import { GeneratedPaperSchema, GeneratedPaperData } from "./types";

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY ?? "",
});

// Best free model for structured JSON output
const MODEL = "llama-3.3-70b-versatile";

export async function generatePaper(prompt: string): Promise<GeneratedPaperData> {
  let lastError: Error = new Error("Unknown error");

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await client.chat.completions.create({
        model: MODEL,
        max_tokens: 8192,
        temperature: 0.3,
        // Forces the model to return valid JSON — no markdown, no preamble
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are an expert CBSE/ICSE exam paper creator for Indian schools. " +
              "Always respond with a single valid JSON object only. No explanation. No markdown.",
          },
          { role: "user", content: prompt },
        ],
      });

      const raw = response.choices[0]?.message?.content ?? "";
      if (!raw) throw new Error("Empty response from LLM");

      // Strip any accidental fences (defensive)
      const clean = raw
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const parsed: unknown = JSON.parse(clean);

      // Zod validates every field — throws ZodError on bad shape
      const validated = GeneratedPaperSchema.parse(parsed);
      return validated;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.error(`[LLM] Attempt ${attempt} failed:`, lastError.message);
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
  }

  throw lastError;
}
