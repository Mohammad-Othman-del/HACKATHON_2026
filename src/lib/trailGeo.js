// Geographic helpers, route optimization, and walking-path utilities for Old City trails.

const EARTH_RADIUS_M = 6371000;
const ALLEY_DETOUR_FACTOR = 1.35; // Old City alleys are winding, not straight lines

export const INTEREST_CATS = {
  history: ["gates", "landmarks", "markets"],
  religious: ["religious"],
  food: ["food"],
  crafts: ["crafts", "shops"],
};

export const START_GATES = [
  { id: "damascus-gate", labelKey: "startDamascus", lat: 31.7816, lng: 35.2302 },
  { id: "jaffa-gate", labelKey: "startJaffa", lat: 31.7767, lng: 35.2276 },
];

/** Great-circle distance in meters between two { lat, lng } points. */
export function haversineMeters(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return 0;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h))));
}

/** Realistic walking minutes through Old City alleys. */
export function estimateWalkMinutes(meters, kids = false) {
  if (!meters) return 0;
  const speedMPerMin = kids ? 55 : 65; // ~3.3 km/h with kids, ~3.9 km/h relaxed adult pace
  return Math.max(1, Math.round((meters * ALLEY_DETOUR_FACTOR) / speedMPerMin));
}

function getCoords(place) {
  return place?.location?.lat != null && place?.location?.lng != null
    ? { lat: place.location.lat, lng: place.location.lng }
    : null;
}

function pathLength(items, startCoords) {
  let total = 0;
  if (startCoords && items.length > 0) {
    total += haversineMeters(startCoords, items[0].coords);
  }
  for (let i = 1; i < items.length; i++) {
    total += haversineMeters(items[i - 1].coords, items[i].coords);
  }
  return total;
}

/**
 * Orders trail stops geographically using Nearest-Neighbor + 2-Opt uncrossing.
 * @param {Array<{ id: string, note: string }>} stops
 * @param {Map<string, object>} placeById
 * @param {{ lat: number, lng: number } | null} startCoords
 * @param {string | null} anchorId - if present in stops, locked as stop #1
 */
export function optimizeStopOrder(stops, placeById, startCoords = null, anchorId = null) {
  const withCoords = [];
  const withoutCoords = [];

  for (const s of stops) {
    const place = placeById.get(s.id);
    if (!place) continue;
    const coords = getCoords(place);
    if (coords) withCoords.push({ stop: s, coords });
    else withoutCoords.push(s);
  }

  if (withCoords.length <= 1) {
    return [...withCoords.map((x) => x.stop), ...withoutCoords];
  }

  // 1. Pick starting stop
  const remaining = [...withCoords];
  let firstIdx = 0;
  if (anchorId) {
    const idx = remaining.findIndex((x) => x.stop.id === anchorId);
    if (idx >= 0) firstIdx = idx;
  } else if (startCoords) {
    let bestD = Infinity;
    remaining.forEach((x, i) => {
      const d = haversineMeters(startCoords, x.coords);
      if (d < bestD) {
        bestD = d;
        firstIdx = i;
      }
    });
  }

  const ordered = [remaining.splice(firstIdx, 1)[0]];

  // 2. Nearest-Neighbor greedy pass
  while (remaining.length > 0) {
    const last = ordered[ordered.length - 1];
    let nearestIdx = 0;
    let nearestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineMeters(last.coords, remaining[i].coords);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }
    ordered.push(remaining.splice(nearestIdx, 1)[0]);
  }

  // 3. 2-Opt pass to eliminate any remaining path crossings (index 0 stays anchored)
  const lockStart = Boolean(anchorId || startCoords);
  const startIdx = lockStart ? 1 : 0;
  let improved = true;
  let guard = 0;
  while (improved && guard++ < 20) {
    improved = false;
    let bestLen = pathLength(ordered, startCoords);
    for (let i = startIdx; i < ordered.length - 1; i++) {
      for (let k = i + 1; k < ordered.length; k++) {
        const candidate = [
          ...ordered.slice(0, i),
          ...ordered.slice(i, k + 1).reverse(),
          ...ordered.slice(k + 1),
        ];
        const len = pathLength(candidate, startCoords);
        if (len + 5 < bestLen) {
          ordered.splice(0, ordered.length, ...candidate);
          bestLen = len;
          improved = true;
        }
      }
    }
  }

  return [...ordered.map((x) => x.stop), ...withoutCoords];
}

/**
 * Smart offline/fallback trail generator: scores places by interests, unvisited status,
 * shop representation, and proximity, then optimizes geographic order.
 */
export function buildOfflineTrail(
  places,
  { hours = 2, interests = [], kids = false, startId = null, startCoords = null, seen = [], unseenOnly = false },
  t
) {
  const seenSet = new Set(seen);
  const cats = new Set(interests.flatMap((k) => INTEREST_CATS[k] || []));
  const want = Math.max(3, Math.min(places.length, hours * 2));
  const placeById = new Map(places.map((p) => [p.id, p]));
  const anchorPlace = startId ? placeById.get(startId) : null;
  const anchorCoords = startCoords || getCoords(anchorPlace);

  let pool = places.filter((p) => !unseenOnly || !seenSet.has(p.id) || p.id === startId);
  if (pool.length < 3) pool = [...places];

  const scored = pool.map((p) => {
    let score = 0;
    if (cats.size === 0 || cats.has(p.category)) score += 4;
    if (!seenSet.has(p.id)) score += 1.5;
    if (p.type === "shop") score += 1.2;
    if (p.offer) score += 0.8;
    if (kids && (p.category === "food" || p.category === "crafts" || p.category === "gates")) score += 1;
    if (anchorCoords && getCoords(p)) {
      const dist = haversineMeters(anchorCoords, getCoords(p));
      score += Math.max(0, 1.5 - dist / 600);
    }
    if (startId && p.id === startId) score += 100;
    return { place: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const picked = scored.slice(0, want).map((x) => x.place);

  // Guarantee at least one local shop so the trail supports Old City merchants
  if (!picked.some((p) => p.type === "shop")) {
    const shop = scored.find((x) => x.place.type === "shop")?.place;
    if (shop) picked[picked.length - 1] = shop;
  }

  const rawStops = picked.map((p) => ({ id: p.id, note: "" }));
  const ordered = optimizeStopOrder(rawStops, placeById, anchorCoords, startId);

  return {
    title: t("yourTrail"),
    startId: startId || null,
    stops: ordered.map((s, i) => ({
      ...s,
      note: i === 0 ? t("startHere") : t("nextStop"),
    })),
  };
}

/** Attaches leg-by-leg walking distances/minutes and route totals to a trail object. */
export function enrichTrailWithLegs(trail, places, kids = false) {
  if (!trail?.stops?.length) return trail;
  const placeById = new Map(places.map((p) => [p.id, p]));
  let totalMeters = 0;
  let totalWalkMinutes = 0;

  const stops = trail.stops
    .filter((s) => placeById.has(s.id))
    .map((s, i, arr) => {
      if (i === 0) return { ...s, walkMeters: 0, walkMinutes: 0 };
      const prev = placeById.get(arr[i - 1].id);
      const cur = placeById.get(s.id);
      const meters = haversineMeters(getCoords(prev), getCoords(cur));
      const minutes = estimateWalkMinutes(meters, kids);
      totalMeters += meters;
      totalWalkMinutes += minutes;
      return { ...s, walkMeters: meters, walkMinutes: minutes };
    });

  return {
    ...trail,
    stops,
    totalMeters,
    totalWalkMinutes,
    estimatedTotalMinutes: totalWalkMinutes + stops.length * 15,
  };
}

/** Builds a Google Maps multi-stop walking directions URL for the trail. */
export function googleMapsTrailUrl(placesInOrder) {
  const pts = placesInOrder.map(getCoords).filter(Boolean);
  if (pts.length === 0) return null;
  const fmt = (c) => `${c.lat},${c.lng}`;
  if (pts.length === 1) {
    return `https://www.google.com/maps/dir/?api=1&destination=${fmt(pts[0])}&travelmode=walking`;
  }
  const origin = fmt(pts[0]);
  const destination = fmt(pts[pts.length - 1]);
  const waypoints = pts.slice(1, -1).map(fmt).join("|");
  const wpParam = waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : "";
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${wpParam}&travelmode=walking`;
}

// Slightly padded polygon of Jerusalem's Old City walls (~25m margin at gates)
const OLD_CITY_WALLS = [
  [31.7767, 35.2270],
  [31.7798, 35.2256],
  [31.7820, 35.2302],
  [31.7831, 35.2340],
  [31.7836, 35.2370],
  [31.7809, 35.2376],
  [31.7752, 35.2370],
  [31.7745, 35.2345],
  [31.7734, 35.2325],
  [31.7724, 35.2296],
  [31.7724, 35.2266],
  [31.7755, 35.2270],
];

/** Point-in-polygon check against the Old City walls. */
export function isInsideOldCity(lat, lng) {
  let inside = false;
  for (let i = 0, j = OLD_CITY_WALLS.length - 1; i < OLD_CITY_WALLS.length; j = i++) {
    const [yi, xi] = OLD_CITY_WALLS[i];
    const [yj, xj] = OLD_CITY_WALLS[j];
    if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Fetches a true pedestrian alleyway route (OSM routed-foot) for Leaflet rendering.
 * Validates every leg against the Old City walls geofence and a max-detour guard so
 * routes between Old City stops never exit the walls.
 */
export async function fetchWalkingPath(placesInOrder, timeoutMs = 4500) {
  const pts = placesInOrder.map(getCoords).filter(Boolean);
  if (pts.length < 2) return null;
  const coords = pts.map((c) => `${c.lng},${c.lat}`).join(";");
  const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coords}?overview=false&geometries=geojson&steps=true`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const legs = data?.routes?.[0]?.legs;
    if (!Array.isArray(legs) || legs.length !== pts.length - 1) return null;

    const stitched = [];
    for (let i = 0; i < legs.length; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const leg = legs[i];
      const rawSteps = (leg.steps || []).flatMap((s) => s.geometry?.coordinates || []);
      const legCoords = rawSteps.map(([lng, lat]) => [lat, lng]);

      const directM = haversineMeters(a, b);
      const bothInside = isInsideOldCity(a.lat, a.lng) && isInsideOldCity(b.lat, b.lng);
      const staysInside = !bothInside || legCoords.every(([lat, lng]) => isInsideOldCity(lat, lng));
      const reasonableDist = (leg.distance || 0) <= Math.max(directM * 2.6, directM + 220);

      const segment =
        legCoords.length >= 2 && staysInside && reasonableDist
          ? [[a.lat, a.lng], ...legCoords, [b.lat, b.lng]]
          : [[a.lat, a.lng], [b.lat, b.lng]];

      for (const pt of segment) {
        const prev = stitched[stitched.length - 1];
        if (!prev || prev[0] !== pt[0] || prev[1] !== pt[1]) stitched.push(pt);
      }
    }

    return stitched.length >= 2 ? stitched : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
