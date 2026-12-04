"use client";

// The Leaflet map itself. Loaded only in the browser (see app/map/page.tsx).
// Owner: Frontend A.

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { spots } from "@/lib/spots";
import type { Lang } from "@/lib/types";

const OLD_CITY_CENTER: [number, number] = [31.7785, 35.2315];

export default function MapView({ lang, stamps }: { lang: Lang; stamps: string[] }) {
  return (
    <MapContainer
      center={OLD_CITY_CENTER}
      zoom={16}
      scrollWheelZoom
      className="h-[60vh] w-full rounded-xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {spots.map((spot) => {
        const stamped = stamps.includes(spot.id);
        return (
          <CircleMarker
            key={spot.id}
            center={[spot.lat, spot.lng]}
            radius={12}
            pathOptions={{
              color: stamped ? "#2f855a" : "#b08d57",
              fillOpacity: 0.85,
            }}
          >
            <Popup>
              <strong>{spot.name[lang]}</strong>
              <br />
              <Link href={`/spot/${spot.id}`}>
                {lang === "ar" ? "اسمع الحكاية ←" : "Hear the story →"}
              </Link>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
