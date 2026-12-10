"use client";

import { useEffect, useState } from "react";

/** False during the server render and first paint; true once the browser store has loaded. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
