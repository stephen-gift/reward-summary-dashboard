"use client";

import { useAppStore } from "../../store";
import { walletSummary } from "@/utils/rewards";
import { useNow } from "./useNow";

/** Balances as of the app's current date. */
export function useWallet() {
  const orders = useAppStore((s) => s.orders);
  const payouts = useAppStore((s) => s.payouts);
  const { today } = useNow();
  return walletSummary(orders, payouts, today);
}
