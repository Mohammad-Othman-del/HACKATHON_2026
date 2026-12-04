import spotsData from "@/data/spots.json";
import type { Spot } from "./types";

export const spots = spotsData as Spot[];

export function getSpot(id: string): Spot | undefined {
  return spots.find((s) => s.id === id);
}

// Number of stamps needed for the "Jerusalem Explorer" title.
export const EXPLORER_STAMPS = 3;
