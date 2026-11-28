import { createServerFn } from "@tanstack/react-start";
import { RESUME_BRIEF } from "@/data/resume";

interface DraftInput {
  company: string;
  role: string;
  jd: string;
  kind: "cover" | "note";
  hits: string;
}

const calls: number[] = [];

function allowed(): boolean {
  const now = Date.now();
  while (calls.length > 0 && now - calls[0] > 10 * 60 * 1000) calls.shift();
  if (calls.length >= 8) return false;
  calls.push(now);
  return true;
}

function readInput(input: unknown): DraftInput {
  if (!input || typeof input !== "object") throw new Error("Missing draft details.");
  const value = input as Partial<DraftInput>;
  const company = typeof value.company === "string" ? value.company.slice(0, 120).trim() : "";
  const role = typeof value.role === "string" ? value.role.slice(0, 160).trim() : "";
  const jd = typeof value.jd === "string" ? value.jd.slice(0, 3500).trim() : "";
  const hits = typeof value.hits === "string" ? value.hits.slice(0, 300).trim() : "";
  const kind = value.kind === "note" ? "note" : "cover";
  if (jd.length < 40) throw new Error("Paste a longer job description first.");
  return { company, role, jd, kind, hits };
}

export const draftNote = createServerFn({ method: "POST" })
  .validator(readInput)
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return { ok: false as const, error: "Grok drafting is unavailable in this preview. Use the resume note." };
    }
    if (!allowed()) {
      return { ok: false as const, error: "Draft limit reached for now. Use the resume note, then try again later." };
    }

    const shape =
      data.kind === "note"
        ? "Write a LinkedIn note under 75 words. No subject line."
        : "Write a cover note of 120 to 160 words. No subject line.";

    const response = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 420,
        temperature: 0.4,
        messages: [
          {
            role: "system",
            content:
              "You draft job-application text. Use only the resume facts provided. Never invent employers, dates, metrics, degrees, or skills. Plain text only.",
          },
          {
            role: "user",
            content: `${shape}
Company: ${data.company || "the hiring team"}
Role: ${data.role || "the open role"}
Skills from his resume that appear in the description: ${data.hits || "use the closest real overlap"}

Job description:
${data.jd}

Resume facts:
${RESUME_BRIEF}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return { ok: false as const, error: `Drafter returned ${response.status}. The resume note is still usable.` };
    }

    const body = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) return { ok: false as const, error: "Drafter returned an empty note." };
    return { ok: true as const, text };
  });
