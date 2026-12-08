"use client";
// Favourites live in this browser only: no accounts, nothing sent anywhere.
import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";

const KEY = "saved-listings";
const EVENT = "saved-listings-change";

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

let cache = "";
let parsed: string[] = [];
function snapshot() {
  const raw = typeof localStorage === "undefined" ? "[]" : (localStorage.getItem(KEY) ?? "[]");
  if (raw !== cache) {
    cache = raw;
    parsed = read();
  }
  return parsed;
}
const empty: string[] = [];

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useSaved() {
  return useSyncExternalStore(subscribe, snapshot, () => empty);
}

export function toggleSaved(id: string) {
  const now = read();
  const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

export function SaveButton({ id, label, variant = "overlay" }: { id: string; label: string; variant?: "overlay" | "inline" }) {
  const saved = useSaved().includes(id);
  return (
    <button
      type="button"
      className={`save save--${variant}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      onClick={(e) => {
        e.preventDefault();
        toggleSaved(id);
      }}
    >
      <Icon name="heart" size={variant === "overlay" ? 20 : 18} />
      {variant === "inline" && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}

export function SavedCount() {
  const n = useSaved().length;
  return n ? <span className="saved-count num">{n}</span> : null;
}
