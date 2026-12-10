import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { offerById } from "@/data/offers";
import { DAY_MS, addDays, quote, toISODate } from "@/utils/rewards";

export type PaymentInfo =
  | { method: "card"; brand: string; last4: string }
  | { method: "transfer"; bank: string }
  | { method: "cashback" };

/** A paid booking made through the app. */
export interface Order {
  id: string;
  /** Shown to the user, e.g. BK-7KQ2ZD. */
  ref: string;
  offerId: string;
  title: string;
  merchant: string;
  category: string;
  location: string;
  unit: string;
  dateLabel: string;
  quantity: number;
  /** Stay, flight or event date (YYYY-MM-DD). */
  serviceDate: string;
  unitPrice: number;
  subtotal: number;
  discount: number;
  promoCode?: string;
  cashbackApplied: number;
  fee: number;
  /** What the card or transfer was charged. */
  charged: number;
  cashbackRate: number;
  cashback: number;
  payment: PaymentInfo;
  createdAt: string;
  status: "confirmed" | "cancelled";
  cancelledAt?: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

/** Cashback sent to a bank account. */
export interface Payout {
  id: string;
  ref: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  createdAt: string;
}

interface AppState {
  orders: Order[];
  payouts: Payout[];
  accounts: BankAccount[];
  goal: number;
  guideDismissed: boolean;
  /** Demo only: days the app's clock has been moved forward. */
  clockOffsetDays: number;

  placeOrder: (order: Order) => void;
  cancelOrder: (id: string, at: string) => void;
  requestPayout: (payout: Payout) => void;
  addAccount: (account: BankAccount) => void;
  removeAccount: (id: string) => void;
  setGoal: (goal: number) => void;
  setGuideDismissed: (dismissed: boolean) => void;
  advanceClock: (days: number) => void;
  reset: () => void;
}

/** Builds a seed order from the catalogue, booked `bookedDaysAgo` with the service `serviceInDays` from today. */
function seedOrder(
  n: number,
  offerId: string,
  quantity: number,
  bookedDaysAgo: number,
  serviceInDays: number,
  payment: PaymentInfo
): Order {
  const offer = offerById(offerId)!;
  const today = toISODate(new Date());
  const q = quote({ price: offer.price, quantity, rate: offer.cashbackRate });
  return {
    id: `ord-seed-${n}`,
    ref: `BK-SEED${String(n).padStart(2, "0")}`,
    offerId,
    title: offer.title,
    merchant: offer.merchant,
    category: offer.category,
    location: offer.location,
    unit: offer.unit,
    dateLabel: offer.dateLabel,
    quantity,
    serviceDate: addDays(today, serviceInDays),
    unitPrice: offer.price,
    subtotal: q.subtotal,
    discount: 0,
    cashbackApplied: 0,
    fee: q.fee,
    charged: q.total,
    cashbackRate: offer.cashbackRate,
    cashback: q.cashback,
    payment,
    createdAt: new Date(Date.now() - bookedDaysAgo * DAY_MS).toISOString(),
    status: "confirmed",
  };
}

const visa = { method: "card", brand: "Visa", last4: "4081" } as const;
const master = { method: "card", brand: "Mastercard", last4: "8381" } as const;
const transfer = { method: "transfer", bank: "Wema Bank" } as const;

const initial = () => ({
  orders: [
    seedOrder(1, "harbour-point-deluxe", 2, 150, -140, visa),
    seedOrder(2, "westair-accra", 1, 120, -100, transfer),
    seedOrder(3, "oasis-spa-day", 2, 95, -90, master),
    seedOrder(4, "eko-live-vip", 2, 70, -60, visa),
    seedOrder(5, "lakeside-golf", 1, 55, -50, visa),
    seedOrder(6, "ember-salt-tasting", 4, 40, -38, transfer),
    seedOrder(7, "coastline-villa", 3, 30, -20, master),
    seedOrder(8, "cityride-airport", 2, 25, -22, visa),
    seedOrder(9, "stadium-premium", 3, 14, -2, visa),
    seedOrder(10, "screenhouse-premiere", 1, 5, -1, master),
    seedOrder(11, "skyroute-abuja", 2, 3, 12, visa),
    seedOrder(12, "greenhill-retreat", 1, 1, 25, transfer),
  ],
  payouts: [
    {
      id: "pay-seed-1",
      ref: "PO-SEED01",
      amount: 30000,
      bankName: "GTBank",
      accountNumber: "0123456789",
      accountName: "JUSTINA CLARK",
      createdAt: new Date(Date.now() - 45 * DAY_MS).toISOString(),
    },
  ] as Payout[],
  accounts: [{ id: "acct-seed-1", bankName: "GTBank", accountNumber: "0123456789", accountName: "JUSTINA CLARK" }] as BankAccount[],
  goal: 100000,
  guideDismissed: false,
  clockOffsetDays: 0,
});

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initial(),
      placeOrder: (order) => set((s) => ({ orders: [order, ...s.orders] })),
      cancelOrder: (id, at) =>
        set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, status: "cancelled", cancelledAt: at } : o)) })),
      requestPayout: (payout) => set((s) => ({ payouts: [payout, ...s.payouts] })),
      addAccount: (account) => set((s) => ({ accounts: [...s.accounts, account] })),
      removeAccount: (id) => set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })),
      setGoal: (goal) => set({ goal }),
      setGuideDismissed: (guideDismissed) => set({ guideDismissed }),
      advanceClock: (days) => set((s) => ({ clockOffsetDays: s.clockOffsetDays + days })),
      reset: () => set(initial()),
    }),
    {
      name: "app-storage",
      version: 4,
      storage: createJSONStorage(() => localStorage),
      // Earlier versions stored hand-entered bookings; start everyone on the new checkout data.
      migrate: () => initial() as unknown as AppState,
    }
  )
);
