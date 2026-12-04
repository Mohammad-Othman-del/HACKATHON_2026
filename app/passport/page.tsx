"use client";

// Jerusalem Digital Passport: stamps + explorer reward. Owner: Frontend A.

import Link from "next/link";
import { EXPLORER_STAMPS, spots } from "@/lib/spots";
import { useProfile, useStamps } from "@/lib/visitor";

export default function PassportPage() {
  const { lang } = useProfile();
  const stamps = useStamps();
  const ar = lang === "ar";
  const explorer = stamps.length >= EXPLORER_STAMPS;

  return (
    <div dir={ar ? "rtl" : "ltr"} className="flex flex-col gap-5">
      <Link href="/map" className="text-sm opacity-70">
        {ar ? "→ الخريطة" : "← Map"}
      </Link>
      <h1 className="text-2xl font-bold">
        {ar ? "جواز سفر القدس الرقمي" : "Jerusalem Digital Passport"}
      </h1>

      <div className="grid grid-cols-2 gap-3">
        {spots.map((spot) => {
          const got = stamps.includes(spot.id);
          return (
            <div
              key={spot.id}
              className={`flex aspect-square flex-col items-center justify-center rounded-full border-4 p-3 text-center text-sm ${
                got ? "border-green-700 bg-green-50" : "border-dashed border-stone/40 opacity-50"
              }`}
            >
              <span className="text-2xl">{got ? "🏛️" : "?"}</span>
              <span className="mt-1 font-medium">{spot.name[lang]}</span>
              {got && <span className="mt-1 text-xs">{spot.merchant.code}</span>}
            </div>
          );
        })}
      </div>

      {explorer ? (
        <div className="rounded-xl bg-stone p-4 text-center text-white">
          <p className="text-xl font-bold">{ar ? "🎉 مستكشف القدس" : "🎉 Jerusalem Explorer"}</p>
          <p className="mt-1 text-sm">
            {ar ? "اعرض هذا الكود في المطعم أو المقهى لخصم أكبر" : "Show this code at a local restaurant or café for a bigger discount"}
          </p>
          <p className="mt-2 font-mono text-lg">EXPLORER-25</p>
        </div>
      ) : (
        <p className="text-center text-sm opacity-70">
          {ar
            ? `اجمع ${EXPLORER_STAMPS - stamps.length} أختام كمان لتصير مستكشف القدس`
            : `Collect ${EXPLORER_STAMPS - stamps.length} more stamp(s) to become a Jerusalem Explorer`}
        </p>
      )}
    </div>
  );
}
