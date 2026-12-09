// progress-core.ts — the pure half of local lesson-progress tracking.
//
// Progress is a local convenience, not a service: it lives in this browser's
// localStorage, requires no account, and nothing is ever transmitted anywhere.
// The pure functions here (parse / serialize / toggle) are side-effect free so
// `node --test` can exercise them; the client component binds them to
// localStorage via useSyncExternalStore.

export const PROGRESS_STORAGE_KEY = "dk-learn-progress";

/** Parse a stored progress value. Anything malformed degrades to empty —
 *  progress is an enhancement, and a corrupt store must never break a page. */
export function parseProgress(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((v): v is string => typeof v === "string" && v.length > 0);
  } catch {
    return [];
  }
}

/** Serialize a progress list, dropping duplicates and keeping insertion order. */
export function serializeProgress(ids: string[]): string {
  return JSON.stringify([...new Set(ids)]);
}

/** Toggle one episode id in a progress list. Returns the new list. */
export function toggleProgress(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id];
}

/** How many of the given episode ids are marked complete. */
export function completedCount(ids: string[], episodeIds: string[]): number {
  const set = new Set(ids);
  return episodeIds.filter((id) => set.has(id)).length;
}