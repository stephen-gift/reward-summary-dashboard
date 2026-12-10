import type { Tone } from "../ui/StatusChip";
import type { CashbackState, OrderState, PayoutState } from "@/utils/rewards";
import type { PaymentInfo } from "../../../store";

export const ORDER_LABEL: Record<OrderState, { label: string; tone: Tone }> = {
  upcoming: { label: "Upcoming", tone: "blue" },
  completed: { label: "Completed", tone: "grey" },
  cancelled: { label: "Cancelled", tone: "red" },
};

export const CASHBACK_LABEL: Record<CashbackState, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "amber" },
  available: { label: "Available", tone: "green" },
  reversed: { label: "Reversed", tone: "red" },
};

export const PAYOUT_LABEL: Record<PayoutState, { label: string; tone: Tone }> = {
  processing: { label: "Processing", tone: "amber" },
  successful: { label: "Paid", tone: "green" },
};

export const paymentLabel = (p: PaymentInfo) =>
  p.method === "card" ? `${p.brand} •••• ${p.last4}` : p.method === "transfer" ? `Bank transfer (${p.bank})` : "Cashback";
