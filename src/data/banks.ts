/** Banks offered for payouts and bank-transfer checkout. */
export const BANKS = [
  "Access Bank",
  "Fidelity Bank",
  "First Bank",
  "GTBank",
  "Kuda",
  "Moniepoint",
  "OPay",
  "PalmPay",
  "Stanbic IBTC",
  "UBA",
  "Wema Bank",
  "Zenith Bank",
];

/**
 * Simulated account-name lookup (real apps call a bank API here).
 * Numbers starting with 000 are treated as not found.
 */
export async function lookUpAccountName(accountNumber: string): Promise<string | null> {
  await new Promise((r) => setTimeout(r, 900));
  if (!/^\d{10}$/.test(accountNumber) || accountNumber.startsWith("000")) return null;
  return "JUSTINA CLARK";
}

/** Test cards for the demo checkout. Only these are accepted. */
export const TEST_CARDS = [
  { number: "4084084084084081", brand: "Visa", result: "success" as const, note: "Approved, asks for an OTP" },
  { number: "5399838383838381", brand: "Mastercard", result: "success" as const, note: "Approved, asks for an OTP" },
  { number: "4000000000000002", brand: "Visa", result: "declined" as const, note: "Declined by the bank" },
  { number: "4000000000009995", brand: "Visa", result: "insufficient" as const, note: "Insufficient funds" },
];

export const DEMO_OTP = "123456";
export const DEMO_PIN = "1234";
