import basePlaces from "./data/places.json";

// ---------- safe localStorage helpers ----------
function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}

// ---------- places ----------
// true in the claude.ai preview build, where some browser features are switched off
export const IS_PREVIEW = import.meta.env.VITE_PREVIEW === "1";

export function getCustomPlaces() {
  return load("customPlaces", []);
}

export function getAllPlaces() {
  const custom = getCustomPlaces();
  const customIds = new Set(custom.map((p) => p.id));
  // a custom place with the same id (e.g. "glass-factory") replaces the template
  // "fill-in" entries are templates waiting for a real story, so they stay hidden
  return [
    ...custom,
    ...basePlaces.filter((p) => !customIds.has(p.id) && p.status !== "fill-in"),
  ];
}

export function getPlace(id) {
  return getAllPlaces().find((p) => p.id === id);
}

export function addCustomPlace(place) {
  const list = getCustomPlaces().filter((p) => p.id !== place.id);
  return save("customPlaces", [place, ...list]);
}

export function slugify(text) {
  const s = (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 40);
  return s || `place-${Date.now()}`;
}

// ---------- passport and points ----------
export const POINTS = { story: 10, purchase: 30 };

export function getPassport() {
  return load("passport", []);
}

export function getWallet() {
  return load("wallet", { points: 0, coupons: [] });
}
function setWallet(w) {
  save("wallet", w);
  window.dispatchEvent(new Event("wallet")); // lets the top bar refresh the balance
}
function addPoints(n) {
  const w = getWallet();
  setWallet({ ...w, points: w.points + n });
}

/** Adds a stamp and its points. Returns true if the story was new. */
export function stamp(id) {
  const seen = getPassport();
  if (seen.includes(id)) return false;
  save("passport", [...seen, id]);
  addPoints(POINTS.story);
  return true;
}

/** The shopkeeper types the shop's code after a purchase. Returns true if it matched. */
export function confirmPurchase(place, code) {
  if (!place.shopCode || code.trim() !== place.shopCode) return false;
  addPoints(POINTS.purchase);
  return true;
}

/** Spends points on a shop's offer. Returns the coupon, or null without enough points. */
export function redeemOffer(place) {
  const w = getWallet();
  if (!place.offer || w.points < place.offer.cost) return null;
  const coupon = { placeId: place.id, code: place.offer.code, at: Date.now() };
  setWallet({ points: w.points - place.offer.cost, coupons: [coupon, ...w.coupons] });
  return coupon;
}

// ---------- AI ----------
/** Calls /api/ai. Returns the model's text, or null when no API key is set (mock mode). */
export async function askAI(prompt) {
  const r = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "AI request failed");
  return data.text === "MOCK" ? null : data.text;
}

/** Pulls the first {...} JSON object out of a model reply. */
export function parseJSON(text) {
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

// ---------- offline ----------
/** Saves every place photo and recording into the service worker cache. */
export async function saveForOffline() {
  if (!("caches" in window)) return false;
  const cache = await caches.open("ocs-media");
  const urls = getAllPlaces()
    .flatMap((p) => [p.image, p.audio])
    .filter((u) => u && u.startsWith("/"));
  await Promise.all(urls.map((u) => cache.add(u).catch(() => {})));
  save("offlineReady", true);
  return true;
}
export const isOfflineReady = () => load("offlineReady", false);

// ---------- last planned trail (shown on the map) ----------
export const getTrail = () => load("lastTrail", null);
export const setTrail = (trail) => save("lastTrail", trail);
