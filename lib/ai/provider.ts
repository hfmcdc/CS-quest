// SERVER ONLY. The one file that knows which AI company we use.
// To switch provider later, change this file; keep askAI() the same.

const URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b"; // override with an AI_MODEL variable in Vercel

export type AIErrorCode = "no_key" | "bad_key" | "blocked" | "rate_limit" | "timeout" | "bad_reply" | "provider_error";

export class AIError extends Error {
  constructor(public code: AIErrorCode, public status?: number) {
    super(code);
    this.name = "AIError";
  }
}

export interface AIReply {
  data: unknown;   // parsed JSON. NOT trusted: the caller must validate it.
  model: string;
  tokens: number;  // used later to measure cost per student
}

/** Send instructions to the AI and get JSON back. The prompts must mention JSON. Never pass student details. */
export async function askAI(system: string, user: string, maxTokens = 2048): Promise<AIReply> {
  const key = process.env.GROQ_API_KEY; // no NEXT_PUBLIC_ prefix, so it stays on the server
  if (!key) throw new AIError("no_key");
  const model = process.env.AI_MODEL || DEFAULT_MODEL;

  let res: Response;
  let body: any;
  try {
    res = await fetch(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        reasoning_effort: "low", // saves tokens
        max_completion_tokens: maxTokens, // includes the model's hidden reasoning
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });
    body = await res.json().catch(() => null);
  } catch (e) {
    const name = (e as Error)?.name;
    throw new AIError(name === "TimeoutError" || name === "AbortError" ? "timeout" : "provider_error");
  }

  if (!res.ok) {
    const code: AIErrorCode =
      res.status === 401 ? "bad_key" : res.status === 403 ? "blocked" : res.status === 429 ? "rate_limit" : "provider_error";
    throw new AIError(code, res.status);
  }

  const text = body?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new AIError("bad_reply");
  try {
    return { data: JSON.parse(text), model, tokens: Number(body?.usage?.total_tokens) || 0 };
  } catch {
    throw new AIError("bad_reply");
  }
}
