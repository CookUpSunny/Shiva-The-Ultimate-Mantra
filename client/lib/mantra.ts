// Length of the bundled mantra recording, used to show how many times it
// loops for a chosen session length. Update if the recording changes; the
// session player still loops by real playback, not by this number.
export const MANTRA_SECONDS = 259.5;

export const SESSION_LENGTHS: { label: string; minutes: number | null }[] = [
  { label: "∞", minutes: null },
  { label: "5", minutes: 5 },
  { label: "10", minutes: 10 },
  { label: "15", minutes: 15 },
  { label: "20", minutes: 20 },
  { label: "30", minutes: 30 },
  { label: "60", minutes: 60 },
];

export function loopsFor(minutes: number) {
  return Math.max(1, Math.round((minutes * 60) / MANTRA_SECONDS));
}
