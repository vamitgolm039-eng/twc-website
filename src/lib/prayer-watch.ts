// Prayer watch: the 24 hours before a convocation, split into 30-minute slots.
export const SLOT_MINUTES = 30;
export const WATCH_HOURS = 24;

export type WatchSlot = { start: string; names: string[]; count: number };

/** The slot start times (ISO, UTC) for an event that starts at `startsAt`. */
export function watchSlots(startsAt: string): string[] {
  const end = new Date(startsAt).getTime();
  const step = SLOT_MINUTES * 60 * 1000;
  const n = (WATCH_HOURS * 60) / SLOT_MINUTES;
  return Array.from({ length: n }, (_, i) => new Date(end - (n - i) * step).toISOString());
}

/** Only a first name is ever shown publicly. */
export const publicName = (name: string) => name.trim().split(/\s+/)[0].slice(0, 20);
