"use client";

// Entry screen: the visitor picks local/tourist + language in 3 seconds.
// Owner: Frontend A.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setProfile } from "@/lib/visitor";
import type { Lang, VisitorType } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const [type, setType] = useState<VisitorType>("tourist");
  const [lang, setLang] = useState<Lang>("en");

  function start() {
    setProfile({ type, lang });
    router.push("/map");
  }

  const choice = (active: boolean) =>
    `flex-1 rounded-xl border px-3 py-3 text-sm font-medium ${
      active ? "border-stone bg-stone text-white" : "border-stone/40 bg-white"
    }`;

  return (
    <div className="flex flex-col gap-8 pt-10 text-center">
      <div>
        <h1 className="text-3xl font-bold">حكاية حجر وزاوية</h1>
        <p className="mt-1 text-lg">A Tale of Stone and Corner</p>
      </div>

      <section className="flex flex-col gap-2">
        <p className="text-sm opacity-70">Who are you? · مين انت؟</p>
        <div className="flex gap-2">
          <button className={choice(type === "local")} onClick={() => setType("local")}>
            ابن بلد / Local
          </button>
          <button className={choice(type === "tourist")} onClick={() => setType("tourist")}>
            سائح / Tourist
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-sm opacity-70">Language · اللغة</p>
        <div className="flex gap-2">
          <button className={choice(lang === "ar")} onClick={() => setLang("ar")}>
            العربية
          </button>
          <button className={choice(lang === "en")} onClick={() => setLang("en")}>
            English
          </button>
        </div>
      </section>

      <button
        onClick={start}
        className="rounded-xl bg-foreground px-4 py-4 text-lg font-semibold text-background"
      >
        Start · ابدأ
      </button>
    </div>
  );
}
