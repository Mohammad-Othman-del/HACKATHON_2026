// Shared AI logic, used by the local dev server and by the Vercel function.
// Picks a provider from the keys you set in .env (or Vercel env vars):
//   GEMINI_API_KEY  -> Google Gemini
//   OPENAI_API_KEY  -> OpenAI
//   none            -> returns "MOCK" so the frontend uses demo answers
export const MAX_PROMPT_CHARS = 12000;

export async function askAI(prompt, env = process.env, { json = false } = {}) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    const err = new Error("Missing prompt");
    err.status = 400;
    throw err;
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    const err = new Error("Prompt too long");
    err.status = 400;
    throw err;
  }

  if (env.GEMINI_API_KEY) {
    const model = env.GEMINI_MODEL || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`;
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      ...(json ? { generationConfig: { responseMimeType: "application/json" } } : {}),
    };
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data?.error?.message || "Gemini error");
    return data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ?? "";
  }

  if (env.OPENAI_API_KEY) {
    const body = {
      model: env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      ...(json ? { response_format: { type: "json_object" } } : {}),
    };
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data?.error?.message || "OpenAI error");
    return data.choices?.[0]?.message?.content ?? "";
  }

  return "MOCK";
}
