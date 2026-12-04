import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { fetchWalkingPath } from "../lib/trailGeo.js";

const OLD_CITY = [[31.7725, 35.2255], [31.7835, 35.2375]];
const COLORS = { shop: "#b3862c", historical: "#3a2516", trail: "#a8432f" };

// A real street map (OpenStreetMap tiles drawn with Leaflet).
// If the tiles can't load (no internet), it calls onFail so the page shows the drawn map instead.
export default function RealMap({ places, seen, stops, selected, onSelect, onFail }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const routeLayerRef = useRef(null);
  const pinLayerRef = useRef(null);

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
    routeLayerRef.current = L.layerGroup().addTo(map);
    pinLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      clearTimeout(timer);
      map.remove();
    };
  }, []);

  // Draw trail polyline immediately, then upgrade to real pedestrian alleyway path via OSRM
  const stopKey = stops.map((s) => s.id).join(",");
  useEffect(() => {
    const routeLayer = routeLayerRef.current;
    const map = mapRef.current;
    if (!routeLayer || !map) return;
    routeLayer.clearLayers();
    if (stops.length < 2) return;

    const straight = stops.map((p) => [p.location.lat, p.location.lng]);
    const fallbackLine = L.polyline(straight, {
      color: COLORS.trail, weight: 4, dashArray: "2 10", lineCap: "round",
    }).addTo(routeLayer);

    if (!selected) {
      map.fitBounds(L.latLngBounds(straight), { padding: [36, 36], maxZoom: 17 });
    }

    let cancelled = false;
    fetchWalkingPath(stops).then((walkCoords) => {
      if (cancelled || !walkCoords || !routeLayerRef.current) return;
      routeLayer.clearLayers();
      // Subtle paper casing makes the alleyway route stand out over street labels
      L.polyline(walkCoords, { color: "#fbf7ee", weight: 7, opacity: 0.85, lineCap: "round", lineJoin: "round" }).addTo(routeLayer);
      L.polyline(walkCoords, { color: COLORS.trail, weight: 4, opacity: 0.95, lineCap: "round", lineJoin: "round" }).addTo(routeLayer);
    });

    return () => {
      cancelled = true;
      fallbackLine.remove();
    };
  }, [stopKey]);

  // Redraw pins whenever places, seen, stops, or selection changes
  useEffect(() => {
    const layer = pinLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    places.forEach((p) => {
      const at = [p.location.lat, p.location.lng];
      const n = stops.findIndex((s) => s.id === p.id) + 1;
      const isSel = selected === p.id;
      let marker;
      if (n) {
        marker = L.marker(at, {
          icon: L.divIcon({ className: "", html: `<span class="trail-pin${isSel ? " sel" : ""}">${n}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] }),
          title: p.name?.en || p.name?.ar || "",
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

    if (selected && mapRef.current) {
      const selPlace = places.find((p) => p.id === selected);
      if (selPlace?.location?.lat != null) {
        mapRef.current.panTo([selPlace.location.lat, selPlace.location.lng], { animate: true });
      }
    }
  }, [places, seen, stops, selected]);

  return <div ref={boxRef} className="leaflet-box" dir="ltr" />;
}
