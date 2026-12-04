"use client";

// Story screen: audio, old/new photo slider, "Ask the Stone", corner challenge.
// Owner: Frontend B.

import Link from "next/link";
import { useState } from "react";
import { addStamp, useProfile, useStamps } from "@/lib/visitor";
import type { Spot } from "@/lib/types";

export default function StoryView({ spot }: { spot: Spot }) {
  const { type, lang } = useProfile();
  const stamps = useStamps();
  const ar = lang === "ar";
  const stamped = stamps.includes(spot.id);

  return (
    <div dir={ar ? "rtl" : "ltr"} className="flex flex-col gap-5">
      <Link href="/map" className="text-sm opacity-70">
        {ar ? "→ الخريطة" : "← Map"}
      </Link>

      <h1 className="text-2xl font-bold">{spot.name[lang]}</h1>

      {/* Story audio */}
      {spot.audio[lang] ? (
        <audio controls src={spot.audio[lang]!} className="w-full" />
      ) : (
        <p className="rounded-lg bg-stone/10 px-3 py-2 text-sm opacity-70">
          {ar ? "الصوت قريباً" : "Audio coming soon"}
        </p>
      )}

      <BeforeAfter oldSrc={spot.photoOld} newSrc={spot.photoNew} ar={ar} />

      <p className="leading-relaxed">{spot.story[type][lang]}</p>

      <AskTheStone spotId={spot.id} type={type} lang={lang} />

      {/* Corner challenge */}
      <section className="rounded-xl border-2 border-dashed border-stone p-4">
        <h2 className="font-semibold">{ar ? "تحدي الزاوية" : "Corner Challenge"}</h2>
        <p className="mt-1 text-sm">
          {ar
            ? `على بُعد ${spot.merchant.distanceM} متر: ${spot.merchant.name}. ادخل واسأل عن سر الصنعة — ${spot.merchant.offer}.`
            : `${spot.merchant.distanceM} m away: ${spot.merchant.name}. Step in and ask about their craft — ${spot.merchant.offer}.`}
        </p>
        <button
          onClick={() => addStamp(spot.id)}
          disabled={stamped}
          className="mt-3 w-full rounded-lg bg-stone px-4 py-3 font-medium text-white disabled:bg-green-700"
        >
          {stamped
            ? ar ? "✅ أخذت الختم" : "✅ Stamp collected"
            : ar ? "تفعيل الختم عند التاجر" : "Collect stamp at the shop"}
        </button>
        {stamped && (
          <Link href="/passport" className="mt-2 block text-center text-sm underline">
            {ar ? "افتح جوازي" : "Open my passport"}
          </Link>
        )}
      </section>
    </div>
  );
}

function BeforeAfter({ oldSrc, newSrc, ar }: { oldSrc: string; newSrc: string; ar: boolean }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="flex flex-col gap-1">
      <div className="relative aspect-[8/5] w-full overflow-hidden rounded-xl" dir="ltr">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={newSrc} alt="Today" className="absolute inset-0 h-full w-full object-cover" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={oldSrc}
          alt="Then"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        />
        <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${pos}%` }} />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={ar ? "زمان واليوم" : "Then and now"}
        dir="ltr"
      />
    </div>
  );
}

function AskTheStone({ spotId, type, lang }: { spotId: string; type: string; lang: string }) {
  const ar = lang === "ar";
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setLoading(true);
    setAnswer(null);
    const form = new FormData();
    form.append("image", file);
    form.append("spotId", spotId);
    form.append("type", type);
    form.append("lang", lang);
    try {
      const res = await fetch("/api/ask", { method: "POST", body: form });
      const data = await res.json();
      setAnswer(data.answer ?? data.error ?? "…");
    } catch {
      setAnswer(ar ? "صار خطأ، جرب مرة ثانية." : "Something went wrong, try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{ar ? "اسأل الحجر" : "Ask the Stone"}</h2>
      <p className="text-sm opacity-70">
        {ar ? "صوّر نقش، باب أو قطعة حرفية واسأل: شو هاد؟" : "Photograph a carving, door or craft and ask: what is this?"}
      </p>
      <label className="mt-3 block w-full cursor-pointer rounded-lg bg-foreground px-4 py-3 text-center font-medium text-background">
        {loading ? (ar ? "بفكر…" : "Thinking…") : ar ? "📷 صوّر" : "📷 Take a photo"}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => onPhoto(e.target.files?.[0])}
        />
      </label>
      {answer && <p className="mt-3 whitespace-pre-line leading-relaxed">{answer}</p>}
    </section>
  );
}
