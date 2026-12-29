import { useSyncExternalStore } from "react";
import { toast } from "sonner";

import { bankSchema, seedBank, type Bank, type Result } from "./demo-bank";

// Demo state stays in this browser tab. Nothing is sent to a server.
const KEY = "dd-demo-bank-v2";
const initial = seedBank();
let current: Bank | null = null;
const listeners = new Set<() => void>();

function load(): Bank {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return initial;
    const parsed = bankSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : initial;
  } catch {
    // Storage can be blocked or hold bad data; the demo then starts fresh.
    return initial;
  }
}

export function getBank(): Bank {
  current ??= load();
  return current;
}

export function setBank(next: Bank): void {
  current = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the demo still works until the page is reloaded.
  }
  for (const listener of listeners) listener();
}

export function resetBank(): void {
  setBank(seedBank());
}

/** Saves a successful change and tells the visitor how it went. */
export function commit(result: Result, success: string): boolean {
  if (!result.ok) {
    toast.error(result.error);
    return false;
  }
  setBank(result.bank);
  toast.success(success);
  return true;
}

export const now = () => new Date().toISOString();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBank(): Bank {
  return useSyncExternalStore(subscribe, getBank, () => initial);
}
