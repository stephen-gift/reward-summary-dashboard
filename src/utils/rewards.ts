import type { Order, Payout } from "../../store";

// ---------- Rules ----------

/** Days after the service date before cashback can be cashed out (covers refunds and no-shows). */
export const CLEARING_DAYS = 3;
/** Smallest payout, in naira. */
export const MIN_CASHOUT = 1000;
/** How long a payout shows as "processing". */
export const PAYOUT_PROCESSING_MS = 6000;
export const DAY_MS = 86_400_000;

export const CATEGORIES = ["Travel", "Transport", "Entertainment", "Food", "Wellness", "Sports"] as const;

/** One colour per category, used by charts, tags and offer cards. */
export const CATEGORY_COLORS: Record<string, string> = {
  Travel: "#1F8A66",
  Transport: "#5B7CFA",
  Entertainment: "#E0703A",
  Food: "#C8A23A",
  Wellness: "#2BA8B8",
  Sports: "#8E5CD9",
};
export const categoryColor = (category: string) => CATEGORY_COLORS[category] ?? "#8A8B83";

/** Promo codes take money off at checkout, up to a cap. */
export const PROMO_CODES: Record<string, { percent: number; cap: number }> = {
  SAVE10: { percent: 10, cap: 10000 },
  BONUS20: { percent: 20, cap: 25000 },
};

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const formatPercent = (rate: number) => `${+(rate * 100).toFixed(1)}%`;

// ---------- Dates (YYYY-MM-DD, local time) ----------

export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseISODate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (iso: string, days: number) => {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

export const daysBetween = (fromIso: string, toIso: string) =>
  Math.round((parseISODate(toIso).getTime() - parseISODate(fromIso).getTime()) / DAY_MS);

// ---------- Pricing ----------

/** 1% service fee on what's charged, capped at ₦2,000. */
export const serviceFee = (charged: number) => (charged <= 0 ? 0 : Math.min(2000, Math.round(charged * 0.01)));

export interface Quote {
  subtotal: number;
  discount: number;
  cashbackApplied: number;
  fee: number;
  /** What the card or transfer is charged. */
  total: number;
  /** Cashback this booking earns: the rate on what you actually pay for the service. */
  cashback: number;
}

export function quote({
  price,
  quantity,
  rate,
  promoCode,
  cashbackToUse = 0,
}: {
  price: number;
  quantity: number;
  rate: number;
  promoCode?: string | null;
  cashbackToUse?: number;
}): Quote {
  const subtotal = price * quantity;
  const promo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const discount = promo ? Math.min(promo.cap, round2((subtotal * promo.percent) / 100)) : 0;
  const afterDiscount = subtotal - discount;
  const cashbackApplied = round2(Math.max(0, Math.min(cashbackToUse, afterDiscount)));
  const paidForService = round2(afterDiscount - cashbackApplied);
  const fee = serviceFee(paidForService);
  return {
    subtotal,
    discount,
    cashbackApplied,
    fee,
    total: round2(paidForService + fee),
    cashback: round2(paidForService * rate),
  };
}

// ---------- Lifecycle ----------

export type OrderState = "upcoming" | "completed" | "cancelled";
export type CashbackState = "pending" | "available" | "reversed";
export type PayoutState = "processing" | "successful";

export const orderState = (o: Order, today: string): OrderState =>
  o.status === "cancelled" ? "cancelled" : today > o.serviceDate ? "completed" : "upcoming";

export const cashbackReleaseDate = (o: Order) => addDays(o.serviceDate, CLEARING_DAYS);

export const cashbackState = (o: Order, today: string): CashbackState =>
  o.status === "cancelled" ? "reversed" : today >= cashbackReleaseDate(o) ? "available" : "pending";

/** Bookings can be cancelled for a full refund until the day before the service date. */
export const canCancel = (o: Order, today: string) => o.status !== "cancelled" && today < o.serviceDate;

export const payoutState = (p: Payout, nowMs: number): PayoutState =>
  nowMs - Date.parse(p.createdAt) >= PAYOUT_PROCESSING_MS ? "successful" : "processing";

export interface WalletSummary {
  /** Cleared cashback minus what's been used at checkout or paid out. */
  available: number;
  /** Earned, waiting to clear. */
  pending: number;
  /** All cashback earned on bookings that weren't cancelled. */
  lifetime: number;
  withdrawn: number;
  usedAtCheckout: number;
  nextRelease: { date: string; amount: number } | null;
}

export function walletSummary(orders: Order[], payouts: Payout[], today: string): WalletSummary {
  let cleared = 0;
  let pending = 0;
  let lifetime = 0;
  let usedAtCheckout = 0;
  const releases = new Map<string, number>();

  for (const o of orders) {
    if (o.status === "cancelled") continue; // cashback reversed; any cashback used was refunded
    usedAtCheckout += o.cashbackApplied;
    lifetime += o.cashback;
    if (cashbackState(o, today) === "available") cleared += o.cashback;
    else {
      pending += o.cashback;
      const date = cashbackReleaseDate(o);
      releases.set(date, (releases.get(date) ?? 0) + o.cashback);
    }
  }
  const withdrawn = payouts.reduce((s, p) => s + p.amount, 0);
  const next = Array.from(releases.keys()).sort()[0];

  return {
    available: round2(Math.max(0, cleared - usedAtCheckout - withdrawn)),
    pending: round2(pending),
    lifetime: round2(lifetime),
    withdrawn: round2(withdrawn),
    usedAtCheckout: round2(usedAtCheckout),
    nextRelease: next ? { date: next, amount: round2(releases.get(next) ?? 0) } : null,
  };
}

// ---------- Reporting ----------

export interface MonthPoint {
  key: string;
  month: string;
  spend: number;
  cashback: number;
}

const active = (orders: Order[]) => orders.filter((o) => o.status !== "cancelled");
const spendOf = (o: Order) => o.subtotal - o.discount;

/** Spend and cashback per month booked, oldest first, with empty months filled in. */
export function monthlySeries(orders: Order[]): MonthPoint[] {
  const list = active(orders);
  if (list.length === 0) return [];
  const totals = new Map<string, { spend: number; cashback: number }>();
  for (const o of list) {
    const key = o.createdAt.slice(0, 7);
    const t = totals.get(key) ?? { spend: 0, cashback: 0 };
    totals.set(key, { spend: t.spend + spendOf(o), cashback: t.cashback + o.cashback });
  }
  const keys = Array.from(totals.keys()).sort();
  const [startY, startM] = keys[0].split("-").map(Number);
  const [endY, endM] = keys[keys.length - 1].split("-").map(Number);

  const points: MonthPoint[] = [];
  for (let y = startY, m = startM; y < endY || (y === endY && m <= endM); m === 12 ? (y++, (m = 1)) : m++) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const t = totals.get(key) ?? { spend: 0, cashback: 0 };
    const month = new Date(y, m - 1, 1).toLocaleString("en-GB", { month: "short", ...(startY !== endY ? { year: "2-digit" } : {}) });
    points.push({ key, month, spend: t.spend, cashback: round2(t.cashback) });
  }
  return points;
}

/** Cashback per category, largest first. */
export function categoryBreakdown(orders: Order[]) {
  const totals = new Map<string, number>();
  for (const o of active(orders)) totals.set(o.category, (totals.get(o.category) ?? 0) + o.cashback);
  return Array.from(totals.entries())
    .map(([name, value]) => ({ name, value: round2(value), color: categoryColor(name) }))
    .sort((a, b) => b.value - a.value);
}

export const totals = (orders: Order[]) => {
  const list = active(orders);
  return {
    cashback: round2(list.reduce((s, o) => s + o.cashback, 0)),
    spend: list.reduce((s, o) => s + spendOf(o), 0),
    count: list.length,
  };
};

export type Range = "3m" | "6m" | "12m" | "all";

export const RANGES: { value: Range; label: string; months: number | null }[] = [
  { value: "3m", label: "3M", months: 3 },
  { value: "6m", label: "6M", months: 6 },
  { value: "12m", label: "1Y", months: 12 },
  { value: "all", label: "All", months: null },
];

/** Orders booked inside the range, and in the same-length period before it (null for "all"). */
export function splitByRange(orders: Order[], range: Range, today: string) {
  const months = RANGES.find((r) => r.value === range)?.months ?? null;
  if (months === null) return { current: orders, previous: null };
  const t = parseISODate(today);
  const start = toISODate(new Date(t.getFullYear(), t.getMonth() - (months - 1), 1));
  const prevStart = toISODate(new Date(t.getFullYear(), t.getMonth() - (2 * months - 1), 1));
  return {
    current: orders.filter((o) => o.createdAt.slice(0, 10) >= start),
    previous: orders.filter((o) => o.createdAt.slice(0, 10) >= prevStart && o.createdAt.slice(0, 10) < start),
  };
}

// ---------- References ----------

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const makeRef = (prefix: string) =>
  `${prefix}-${Array.from({ length: 6 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("")}`;
