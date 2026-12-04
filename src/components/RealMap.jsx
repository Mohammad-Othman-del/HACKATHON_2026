import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const OLD_CITY = [[31.7725, 35.2255], [31.7835, 35.2375]];
const COLORS = { shop: "#b3862c", historical: "#1c2541", trail: "#a8432f" };

// A real street map (OpenStreetMap tiles drawn with Leaflet).
// If the tiles can't load (no internet), it calls onFail so the page shows the drawn map instead.
export default function RealMap({ places, seen, stops, selected, onSelect, onFail }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    const map = L.map(boxRef.current, { minZoom: 15, maxZoom: 19 }).fitBounds(OLD_CITY);
    map.setMaxBounds(L.latLngBounds(OLD_CITY).pad(0.6));
    let loaded = false;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
      .on("tileload", () => (loaded = true))
      .addTo(map);
    const timer = setTimeout(() => !loaded && onFail(), 4000);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      clearTimeout(timer);
      map.remove();
    };
  }, []);

  // redraw pins and the trail whenever something changes
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (stops.length > 1) {
      L.polyline(stops.map((p) => [p.location.lat, p.location.lng]), {
        color: COLORS.trail, weight: 4, dashArray: "2 10", lineCap: "round",
      }).addTo(layer);
    }

    places.forEach((p) => {
      const at = [p.location.lat, p.location.lng];
      const n = stops.findIndex((s) => s.id === p.id) + 1;
      const isSel = selected === p.id;
      let marker;
      if (n) {
        marker = L.marker(at, {
          icon: L.divIcon({ className: "", html: `<span class="trail-pin${isSel ? " sel" : ""}">${n}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] }),
          title: p.name.en,
        });
      } else {
        marker = L.circleMarker(at, {
          radius: isSel ? 13 : 9,
          color: seen.includes(p.id) ? COLORS.trail : "#fbf7ee",
          weight: isSel ? 5 : 3,
          fillColor: COLORS[p.type] || COLORS.shop,
          fillOpacity: 1,
        });
      }
      marker.on("click", () => onSelect(p.id)).addTo(layer);
    });
  }, [places, seen, stops, selected]);

  return <div ref={boxRef} className="leaflet-box" dir="ltr" />;
}
