"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** True only after hydration (portals, document listeners, etc.). */
export function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
