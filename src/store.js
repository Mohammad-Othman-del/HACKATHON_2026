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

// Photos and audio that someone added to a place from the place page (kept in this browser).
export function getMedia() {
  return load("placeMedia", {});
}

/** Adds photos and/or an audio file to a place. Returns false if browser storage is full. */
export function addMedia(id, { photos = [], audio } = {}) {
  const all = getMedia();
  const cur = all[id] || { photos: [], audio: null };
  all[id] = { photos: [...cur.photos, ...photos], audio: audio ?? cur.audio };
  return save("placeMedia", all);
}

export function removePhoto(id, src) {
  const all = getMedia();
  if (!all[id]) return;
  all[id] = { ...all[id], photos: all[id].photos.filter((x) => x !== src) };
  save("placeMedia", all);
}

function withMedia(p) {
  const m = getMedia()[p.id];
  const base = [p.image, ...(p.photos || [])].filter(Boolean);
  const photos = [...new Set([...base, ...(m?.photos || [])])];
  return { ...p, photos, audio: m?.audio || p.audio };
}

export function getAllPlaces() {
  const custom = getCustomPlaces();
  const customIds = new Set(custom.map((p) => p.id));
  // a custom place with the same id (e.g. "glass-factory") replaces the template
  // "fill-in" entries are templates waiting for a real story, so they stay hidden
  return [
    ...custom,
    ...basePlaces.filter((p) => !customIds.has(p.id) && p.status !== "fill-in"),
  ].map(withMedia);
}

/** Reads a picked photo, shrinks it and returns a small JPEG data URL (so it fits in storage). */
export function photoToDataUrl(file, max = 1000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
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

export const PURCHASE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function getWallet() {
  const w = load("wallet", { points: 0, coupons: [], purchases: {} });
  return {
    points: Number(w?.points) || 0,
    coupons: Array.isArray(w?.coupons) ? w.coupons : [],
    purchases: w?.purchases && typeof w.purchases === "object" ? w.purchases : {},
  };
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

/**
 * The shopkeeper types the shop's code after a purchase.
 * Returns "ok" | "wrong" | "cooldown" (prevents farming the same shop repeatedly).
 */
export function confirmPurchase(place, code) {
  if (!place.shopCode || code.trim() !== place.shopCode) return "wrong";
  const w = getWallet();
  const lastAt = w.purchases[place.id];
  if (lastAt && Date.now() - lastAt < PURCHASE_COOLDOWN_MS) return "cooldown";
  setWallet({
    ...w,
    points: w.points + POINTS.purchase,
    purchases: { ...w.purchases, [place.id]: Date.now() },
  });
  return "ok";
}

/** Spends points on a shop's offer. Returns a unique voucher coupon, or null without enough points. */
export function redeemOffer(place) {
  const w = getWallet();
  const existing = w.coupons.find((c) => c.placeId === place.id && !c.used);
  if (existing) return existing;
  if (!place.offer || w.points < place.offer.cost) return null;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const coupon = {
    placeId: place.id,
    code: `${place.offer.code}-${suffix}`,
    at: Date.now(),
    used: false,
  };
  setWallet({
    ...w,
    points: w.points - place.offer.cost,
    coupons: [coupon, ...w.coupons],
  });
  return coupon;
}

/** Marks a redeemed voucher code as used by the shopkeeper. */
export function markCouponUsed(code) {
  const w = getWallet();
  const coupons = w.coupons.map((c) => (c.code === code ? { ...c, used: true, usedAt: Date.now() } : c));
  setWallet({ ...w, coupons });
}

// ---------- AI ----------
/** Calls /api/ai. Returns the model's text, or null when no API key is set (mock mode). */
export async function askAI(prompt, { json = false } = {}) {
  const r = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, json }),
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
