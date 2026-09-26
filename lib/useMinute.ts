"use client";

import { useSyncExternalStore } from "react";

function abonner(f: () => void) {
  const t = setInterval(f, 15_000);
  return () => clearInterval(t);
}

// Minute en cours (null pendant le build). Sert à suivre le passage à minuit.
export function useMinute(): number | null {
  return useSyncExternalStore(abonner, () => Math.floor(Date.now() / 60_000), () => null);
}
