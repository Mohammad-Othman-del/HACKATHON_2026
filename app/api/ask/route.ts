// "Ask the Stone": photo + spot → short answer from Gemini.
// Owner: AI/backend C.
//
// The AI may only use facts from our own story for that spot (data/spots.json).
// If it can't connect the photo to those facts, it says so instead of guessing.
// Without GEMINI_API_KEY this returns a fake answer, so the frontend can be built now.

import { GoogleGenAI } from "@google/genai";
import { getSpot } from "@/lib/spots";
import type { Lang, VisitorType } from "@/lib/types";

export async function POST(request: Request) {
  const form = await request.formData();
  const image = form.get("image");
  const spot = getSpot(String(form.get("spotId") ?? ""));
  const type = (form.get("type") === "local" ? "local" : "tourist") as VisitorType;
  const lang = (form.get("lang") === "ar" ? "ar" : "en") as Lang;

  if (!(image instanceof File) || !spot) {
    return Response.json({ error: "Missing image or unknown spot" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({
      answer:
        lang === "ar"
          ? `(جواب تجريبي) هاي الصورة من ${spot.name.ar}. لما نحط مفتاح Gemini رح يجاوب الذكاء الاصطناعي هون.`
          : `(Demo answer) This photo is from ${spot.name.en}. Once the Gemini key is set, the real AI answer appears here.`,
    });
  }

  // TODO (C): tune this prompt. Keep the "only use the facts below" rule.
  const systemInstruction = [
    "You are a warm, concise guide in Jerusalem's Old City.",
    `The visitor is at: ${spot.name.en} (${spot.name.ar}).`,
    `Visitor type: ${type === "local" ? "a local Palestinian visitor who knows the city" : "a foreign tourist"}.`,
    `Answer in ${lang === "ar" ? "Palestinian Arabic dialect" : "simple English"}, in at most 4 sentences.`,
    "Describe what you see in the photo, then connect it ONLY to the facts below.",
    "Do not add historical claims, dates or names that are not in the facts.",
    "If the photo does not match the facts, say what you see and that you don't have its story yet.",
    `End by inviting them to visit ${spot.merchant.name}, ${spot.merchant.distanceM} m away.`,
    "",
    "FACTS:",
    spot.story.tourist.en,
    spot.story.tourist.ar,
    spot.story.local.en,
    spot.story.local.ar,
  ].join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const data = Buffer.from(await image.arrayBuffer()).toString("base64");
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType: image.type || "image/jpeg", data } },
            { text: lang === "ar" ? "شو هاد؟" : "What is this?" },
          ],
        },
      ],
      config: { systemInstruction },
    });
    return Response.json({ answer: response.text });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "AI request failed" }, { status: 500 });
  }
}
