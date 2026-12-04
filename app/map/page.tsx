"use client";

// Map screen: 4 stops in the Old City. Owner: Frontend A.

import dynamic from "next/dynamic";
import Link from "next/link";
import { spots } from "@/lib/spots";
import { useProfile, useStamps } from "@/lib/visitor";

// Leaflet touches `window` when imported, so skip server rendering.
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <div className="h-[60vh] w-full animate-pulse rounded-xl bg-stone/20" />,
});

export default function MapPage() {
  const { lang } = useProfile();
  const stamps = useStamps();
  const ar = lang === "ar";

  return (
    <div dir={ar ? "rtl" : "ltr"} className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{ar ? "المسار" : "Your route"}</h1>
        <Link href="/passport" className="rounded-full bg-stone px-3 py-1 text-sm text-white">
          {ar ? "جوازي" : "Passport"} · {stamps.length}/{spots.length}
        </Link>
      </header>

      <MapView lang={lang} stamps={stamps} />

      <ul className="flex flex-col gap-2">
        {spots.map((spot) => (
          <li key={spot.id}>
            <Link
              href={`/spot/${spot.id}`}
              className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm"
            >
              <span>{spot.name[lang]}</span>
              <span>{stamps.includes(spot.id) ? "✅" : ar ? "←" : "→"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
