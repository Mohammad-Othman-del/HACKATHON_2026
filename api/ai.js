import { askAI } from "./_ai-core.js";

// Vercel serverless function: POST /api/ai  { prompt }  ->  { text }
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { prompt, json } = req.body || {};
    const text = await askAI(prompt, process.env, { json: Boolean(json) });
    res.status(200).json({ text });
  } catch (e) {
    res.status(e.status || 500).json({ error: String(e.message || e) });
  }
}
