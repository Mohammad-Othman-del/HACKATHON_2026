// Everything the browser remembers about the visitor: a random ID, their
// profile (local/tourist + language) and their stamps. No login needed.
// Stamps are saved in the browser and, when Supabase is set up, in the
// user_stamps table too.

import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";
import type { Profile } from "./types";

const ID_KEY = "hikaya.visitorId";
const PROFILE_KEY = "hikaya.profile";
const STAMPS_KEY = "hikaya.stamps";
const EVENT = "hikaya-storage";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage unavailable (private mode etc.) — ignore for the demo
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function useStored(key: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
}

export function getVisitorId(): string {
  let id = read(ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    write(ID_KEY, id);
  }
  return id;
}

// ---- Profile ----

const DEFAULT_PROFILE: Profile = { type: "tourist", lang: "en" };

export function setProfile(profile: Profile) {
  write(PROFILE_KEY, JSON.stringify(profile));
}

export function useProfile(): Profile {
  const raw = useStored(PROFILE_KEY);
  if (!raw) return DEFAULT_PROFILE;
  try {
    return JSON.parse(raw) as Profile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

// ---- Stamps ----

export function useStamps(): string[] {
  const raw = useStored(STAMPS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export async function addStamp(spotId: string) {
  const current: string[] = JSON.parse(read(STAMPS_KEY) ?? "[]");
  if (!current.includes(spotId)) {
    write(STAMPS_KEY, JSON.stringify([...current, spotId]));
  }
  if (supabase) {
    const { error } = await supabase
      .from("user_stamps")
      .insert({ visitor_id: getVisitorId(), spot_id: spotId });
    if (error) console.warn("Supabase stamp not saved:", error.message);
  }
}
