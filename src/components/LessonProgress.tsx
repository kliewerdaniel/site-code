"use client";

// LessonProgress — local, account-free progress tracking.
//
// The store is this browser's localStorage; nothing is transmitted anywhere
// and no account is required (the directive's constraint). State flows through
// useSyncExternalStore so the server render and the first client render agree
// (empty store), then the live store takes over — the same hydration-safe
// pattern GraphExplorer uses for its mount flag.

import { useSyncExternalStore } from "react";
import {
  PROGRESS_STORAGE_KEY,
  completedCount,
  parseProgress,
  serializeProgress,
  toggleProgress,
} from "@/lib/progress-core";

const listeners = new Set<() => void>();

function notify() {
  for (const fn of listeners) fn();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Other tabs writing the same key.
  const onStorage = (e: StorageEvent) => {
    if (e.key === PROGRESS_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(PROGRESS_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

const serverSnapshot = () => "";

function setSnapshot(raw: string) {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, raw);
  } catch {
    // Storage full or blocked: progress is an enhancement, fail soft.
  }
  notify();
}

export function useLessonProgress() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
  const ids = parseProgress(raw);
  return {
    ids,
    isCompleted: (id: string) => ids.includes(id),
    toggle: (id: string) => setSnapshot(serializeProgress(toggleProgress(ids, id))),
    countOf: (episodeIds: string[]) => completedCount(ids, episodeIds),
  };
}

/** The per-lesson toggle. Renders a stable control on the server; the live
 *  state (checked or not) arrives with the client store. */
export function LessonProgressToggle({ episodeId }: { episodeId: string }) {
  const { isCompleted, toggle } = useLessonProgress();
  const done = isCompleted(episodeId);
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => toggle(episodeId)}
      className={`label border px-4 py-2 transition-colors ${
        done
          ? "border-gold bg-gold/10 text-gold"
          : "border-rule text-ink-3 hover:border-gold hover:text-gold"
      }`}
    >
      {done ? "Completed ✓" : "Mark complete"}
    </button>
  );
}

/** "X of N complete" for a set of episodes. Renders nothing on the server;
 *  the count is client state and must not be faked during SSR. */
export function StageProgress({ episodeIds }: { episodeIds: string[] }) {
  const { countOf } = useLessonProgress();
  const done = countOf(episodeIds);
  if (done === 0) return null;
  return (
    <span className="label text-gold">
      {done} of {episodeIds.length} complete
    </span>
  );
}