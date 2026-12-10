/** All amounts are in Nigerian naira. */
export const CURRENCY_SYMBOL = "₦";

const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });
const compact = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** "₦1,234.50" */
export const formatMoney = (amount: number): string => money.format(amount || 0);

/** "₦1.2K", for chart axes. */
export const formatMoneyCompact = (amount: number): string => compact.format(amount || 0);

/** "1,234.50" (kept for older callers). */
export const formatAmountWithCommas = (amount: number): string =>
  (amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** "12 Mar 2025" */
export const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Parses the stored amount strings ("10,000.00") into a number. */
export const toAmount = (value: string | number): number =>
  typeof value === "number" ? value : parseFloat(String(value).replace(/[^0-9.-]+/g, "")) || 0;
