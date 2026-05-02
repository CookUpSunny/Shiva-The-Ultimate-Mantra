import AsyncStorage from "@react-native-async-storage/async-storage";
import type { SacredLocation } from "@/data/temples";

const FAVORITES_KEY = "@shiva_sacred_favorites";

export async function getFavoriteLocationIds(): Promise<string[]> {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function toggleFavoriteLocation(id: string): Promise<string[]> {
  const current = await getFavoriteLocationIds();
  const next = current.includes(id)
    ? current.filter((x) => x !== id)
    : [...current, id];
  try {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

const EARTH_RADIUS_MI = 3958.8;
function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

export function distanceMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_MI * c;
}

export function formatDistance(miles: number | null): string {
  if (miles === null || isNaN(miles)) return "";
  if (miles < 0.1) return "< 0.1 mi";
  if (miles < 10) return `${miles.toFixed(1)} mi`;
  return `${Math.round(miles)} mi`;
}

export interface LocationOpenStatus {
  isOpen: boolean;
  label: string;
}

export function computeOpenStatus(
  hours?: { open: string; close: string }[]
): LocationOpenStatus | null {
  if (!hours || hours.length === 0) return null;
  const now = new Date();
  const minsNow = now.getHours() * 60 + now.getMinutes();
  for (const window of hours) {
    const [oH, oM] = window.open.split(":").map(Number);
    const [cH, cM] = window.close.split(":").map(Number);
    const openMin = oH * 60 + oM;
    const closeMin = cH * 60 + cM;
    if (minsNow >= openMin && minsNow <= closeMin) {
      return { isOpen: true, label: `Open · Closes ${formatTime(window.close)}` };
    }
  }
  // closed — find next opening
  let next = hours[0];
  for (const window of hours) {
    const [oH, oM] = window.open.split(":").map(Number);
    const openMin = oH * 60 + oM;
    if (openMin > minsNow) {
      next = window;
      break;
    }
  }
  return { isOpen: false, label: `Closed · Opens ${formatTime(next.open)}` };
}

function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

export function searchLocations<T extends SacredLocation>(
  locations: T[],
  query: string
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return locations;
  return locations.filter((loc) => {
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.city.toLowerCase().includes(q) ||
      loc.state.toLowerCase().includes(q) ||
      loc.zip.toLowerCase().includes(q) ||
      loc.address.toLowerCase().includes(q)
    );
  });
}

export const TEMPLE_ETIQUETTE = [
  {
    icon: "circle" as const,
    title: "Remove shoes where required",
    body: "Most mandirs have a designated shoe area near the entrance.",
  },
  {
    icon: "user" as const,
    title: "Dress modestly",
    body: "Cover shoulders and knees out of respect for the sacred space.",
  },
  {
    icon: "volume-x" as const,
    title: "Stay quiet in prayer areas",
    body: "Keep voices low. Silence phones during aarti and meditation.",
  },
  {
    icon: "camera-off" as const,
    title: "Ask before taking photos",
    body: "Many temples prohibit photos inside the sanctum. Always ask first.",
  },
  {
    icon: "heart" as const,
    title: "Respect ceremonies and worshippers",
    body: "Move quietly around active pujas. Do not interrupt priests.",
  },
  {
    icon: "compass" as const,
    title: "Visit with reverence, not as a tourist",
    body: "Approach the temple as a sacred space — not a sightseeing stop.",
  },
  {
    icon: "phone" as const,
    title: "Call ahead about meditation access",
    body: "If you plan to meditate at the temple, check in advance.",
  },
];
