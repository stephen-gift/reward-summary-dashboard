"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "../../store";
import { DAY_MS, toISODate } from "@/utils/rewards";

/**
 * The app's current time, including the demo "skip ahead" offset.
 * Pass `tickMs` to re-render on an interval (for live payout status).
 */
export function useNow(tickMs = 0) {
  const offsetDays = useAppStore((s) => s.clockOffsetDays);
  const [real, setReal] = useState(() => Date.now());

  useEffect(() => {
    setReal(Date.now());
    if (!tickMs) return;
    const id = setInterval(() => setReal(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [tickMs, offsetDays]);

  const nowMs = real + offsetDays * DAY_MS;
  return { nowMs, today: toISODate(new Date(nowMs)), offsetDays };
}
