"use client";

import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Collapse,
  Divider,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Grid,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputRightElement,
  PinInput,
  PinInputField,
  SimpleGrid,
  Spinner,
  Stack,
  Switch,
  Text,
  useClipboard,
  useDisclosure,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FiArrowLeft, FiCheck, FiClock, FiCopy, FiCreditCard, FiHome, FiLock } from "react-icons/fi";
import { DEMO_OTP, TEST_CARDS } from "@/data/banks";
import { offerById } from "@/data/offers";
import { useNow } from "@/hooks/useNow";
import { useWallet } from "@/hooks/useWallet";
import { formatDate, formatMoney } from "@/utils/formatAmount";
import { CLEARING_DAYS, PROMO_CODES, addDays, formatPercent, makeRef, quote } from "@/utils/rewards";
import { type Order, type PaymentInfo, useAppStore } from "../../../store";
import { Panel } from "../Panel";
import { Segmented } from "../Overview/Segmented";
import { OfferArt } from "../ui/OfferArt";

type Method = "card" | "transfer";
type Stage = "form" | "authorizing" | "otp" | "transfer" | "confirming" | "finishing";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const digits = (s: string) => s.replace(/\D/g, "");
const groupCard = (s: string) => digits(s).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");

const Checkout = () => {
  const params = useSearchParams();
  const router = useRouter();
  const { today, nowMs } = useNow();
  const wallet = useWallet();
  const placeOrder = useAppStore((s) => s.placeOrder);

  const offer = offerById(params.get("offer"));
  const quantity = Math.max(1, Math.min(offer?.maxQuantity ?? 1, Number(params.get("qty")) || 1));
  const date = params.get("date") ?? "";
  const earliest = offer ? addDays(today, offer.leadDays) : today;

  // Promo code
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Cashback
  const [useCashback, setUseCashback] = useState(false);

  // Payment
  const [method, setMethod] = useState<Method>("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "" });
  const [cardTouched, setCardTouched] = useState(false);
  const [stage, setStage] = useState<Stage>("form");
  const [error, setError] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const testCards = useDisclosure();

  const q = useMemo(
    () =>
      offer
        ? quote({ price: offer.price, quantity, rate: offer.cashbackRate, promoCode: promo, cashbackToUse: useCashback ? wallet.available : 0 })
        : null,
    [offer, quantity, promo, useCashback, wallet.available]
  );

  // Bank transfer: a temporary account that expires in 30 minutes.
  const [transferRef] = useState(() => makeRef("TRF"));
  const virtualAccount = useMemo(() => "78" + String(Math.floor(10_000_000 + Math.random() * 89_999_999)), []);
  const [deadline, setDeadline] = useState(0);
  const [, tick] = useState(0);
  useEffect(() => {
    if (stage !== "transfer") return;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [stage]);
  const secondsLeft = Math.max(0, Math.round((deadline - Date.now()) / 1000));
  const accountCopy = useClipboard(virtualAccount);
  const amountCopy = useClipboard(q ? q.total.toFixed(2) : "");

  if (!offer || !q || !date || date < earliest) {
    return (
      <Panel title="This checkout has expired" description="The deal or date is no longer available. Pick it again to continue.">
        <Button as={NextLink} href={offer ? `/explore/${offer.id}` : "/explore"} leftIcon={<FiArrowLeft />}>
          Back to the deal
        </Button>
      </Panel>
    );
  }

  const payByCashbackOnly = q.total === 0;

  // Card checks
  const cardDigits = digits(card.number);
  const [mm, yy] = card.expiry.split("/").map((s) => Number(s));
  const now = new Date();
  const expiryValid =
    /^\d{2}\/\d{2}$/.test(card.expiry) && mm >= 1 && mm <= 12 && (2000 + yy > now.getFullYear() || (2000 + yy === now.getFullYear() && mm >= now.getMonth() + 1));
  const testCard = TEST_CARDS.find((c) => c.number === cardDigits);
  const cardErrors = {
    number: cardDigits.length !== 16 ? "Enter the 16-digit card number" : !testCard ? "This is a demo. Use one of the test cards below." : null,
    expiry: expiryValid ? null : "Enter a valid expiry date, like 08/29",
    cvv: /^\d{3}$/.test(card.cvv) ? null : "Enter the 3 digits on the back",
  };
  const cardValid = !cardErrors.number && !cardErrors.expiry && !cardErrors.cvv;

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (!PROMO_CODES[code]) {
      setPromoError("That code isn't valid. Try SAVE10 or BONUS20.");
      return;
    }
    setPromo(code);
    setPromoError(null);
  };

  const finish = async (payment: PaymentInfo) => {
    setStage("finishing");
    await wait(700);
    const id = `ord-${Date.now().toString(36)}`;
    const order: Order = {
      id,
      ref: makeRef("BK"),
      offerId: offer.id,
      title: offer.title,
      merchant: offer.merchant,
      category: offer.category,
      location: offer.location,
      unit: offer.unit,
      dateLabel: offer.dateLabel,
      quantity,
      serviceDate: date,
      unitPrice: offer.price,
      subtotal: q.subtotal,
      discount: q.discount,
      promoCode: promo ?? undefined,
      cashbackApplied: q.cashbackApplied,
      fee: q.fee,
      charged: q.total,
      cashbackRate: offer.cashbackRate,
      cashback: q.cashback,
      payment,
      createdAt: new Date(nowMs).toISOString(),
      status: "confirmed",
    };
    placeOrder(order);
    router.replace(`/bookings/${id}?new=1`);
  };

  const payByCard = async () => {
    setCardTouched(true);
    if (!cardValid || !testCard) return;
    setError(null);
    setStage("authorizing");
    await wait(1500);
    if (testCard.result === "declined") {
      setStage("form");
      setError("Your bank declined this card. Try another card, or pay by bank transfer.");
      return;
    }
    if (testCard.result === "insufficient") {
      setStage("form");
      setError("This card doesn't have enough money for this payment. Try another card, or pay by bank transfer.");
      return;
    }
    setOtp("");
    setOtpError(null);
    setStage("otp");
  };

  const verifyOtp = async (code: string) => {
    if (code !== DEMO_OTP) {
      setOtpError(`That code is wrong. In this demo the code is always ${DEMO_OTP}.`);
      return;
    }
    await finish({ method: "card", brand: testCard!.brand, last4: cardDigits.slice(-4) });
  };

  const startTransfer = () => {
    setError(null);
    setDeadline(Date.now() + 30 * 60 * 1000);
    setStage("transfer");
  };

  const confirmTransfer = async () => {
    setStage("confirming");
    await wait(3000);
    await finish({ method: "transfer", bank: "Wema Bank" });
  };

  const busy = stage === "authorizing" || stage === "confirming" || stage === "finishing";

  return (
    <Box>
      <Button as={NextLink} href={`/explore/${offer.id}`} variant="ghost" size="sm" leftIcon={<FiArrowLeft />} mb={3} ml={-2} isDisabled={busy}>
        Back to the deal
      </Button>

      <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.4fr) minmax(0, 1fr)" }} gap={{ base: 4, md: 5 }} alignItems="start">
        <Stack spacing={{ base: 4, md: 5 }} order={{ base: 2, lg: 1 }}>
          {/* ---------- Discounts ---------- */}
          {stage === "form" && (
            <Panel title="Discounts" description="Optional. Both can be used together.">
              <FormControl isInvalid={!!promoError} mb={5}>
                <FormLabel htmlFor="promo">Promo code</FormLabel>
                {promo ? (
                  <Flex align="center" justify="space-between" p={3} borderRadius="lg" bg="accent.subtle">
                    <HStack>
                      <Icon as={FiCheck} color="accent" />
                      <Text fontSize="sm">
                        <b>{promo}</b>: {PROMO_CODES[promo].percent}% off, up to {formatMoney(PROMO_CODES[promo].cap)}
                      </Text>
                    </HStack>
                    <Button size="xs" variant="ghost" onClick={() => setPromo(null)}>
                      Remove
                    </Button>
                  </Flex>
                ) : (
                  <>
                    <InputGroup>
                      <Input
                        id="promo"
                        placeholder="Enter a code"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPromo())}
                        textTransform="uppercase"
                        autoComplete="off"
                      />
                      <InputRightElement w="auto" pr={1.5}>
                        <Button size="sm" variant="soft" onClick={applyPromo}>
                          Apply
                        </Button>
                      </InputRightElement>
                    </InputGroup>
                    {promoError ? (
                      <FormErrorMessage>{promoError}</FormErrorMessage>
                    ) : (
                      <HStack mt={2} spacing={2} fontSize="xs" color="muted" wrap="wrap">
                        <Text>Demo codes:</Text>
                        {Object.keys(PROMO_CODES).map((code) => (
                          <Button
                            key={code}
                            size="xs"
                            variant="soft"
                            borderRadius="full"
                            onClick={() => {
                              setPromo(code);
                              setPromoError(null);
                            }}
                          >
                            {code}
                          </Button>
                        ))}
                      </HStack>
                    )}
                  </>
                )}
              </FormControl>

              <Flex justify="space-between" align="center" gap={4} p={3} borderRadius="lg" borderWidth="1px" borderColor="line">
                <Box>
                  <Text fontSize="sm" fontWeight={600}>
                    Use my cashback
                  </Text>
                  <Text fontSize="xs" color="muted">
                    {wallet.available > 0 ? `${formatMoney(wallet.available)} available to spend` : "You have no available cashback yet"}
                  </Text>
                </Box>
                <Switch
                  colorScheme="brand"
                  isChecked={useCashback}
                  isDisabled={wallet.available <= 0}
                  onChange={(e) => setUseCashback(e.target.checked)}
                  aria-label="Use my cashback"
                />
              </Flex>
            </Panel>
          )}

          {/* ---------- Payment ---------- */}
          <Panel
            title={stage === "otp" ? "Confirm it's you" : stage === "transfer" ? "Pay by bank transfer" : "Payment"}
            description={
              stage === "otp"
                ? "Your bank sent a 6-digit code to your phone."
                : stage === "transfer"
                  ? "Send the exact amount to this account. It only works for this booking."
                  : "No real money is taken. This is a demo checkout."
            }
          >
            {error && (
              <Alert status="error" borderRadius="lg" mb={4}>
                <AlertIcon />
                <AlertDescription fontSize="sm">{error}</AlertDescription>
              </Alert>
            )}

            {busy && (
              <Flex direction="column" align="center" py={10} gap={3} role="status" aria-live="polite">
                <Spinner color="accent" thickness="3px" size="lg" />
                <Text fontWeight={600}>
                  {stage === "authorizing" ? "Contacting your bank…" : stage === "confirming" ? "Looking for your transfer…" : "Confirming your booking…"}
                </Text>
                <Text fontSize="sm" color="muted">
                  Please don&apos;t close this page.
                </Text>
              </Flex>
            )}

            {stage === "otp" && (
              <Box>
                <FormControl isInvalid={!!otpError}>
                  <FormLabel>One-time code</FormLabel>
                  <HStack>
                    <PinInput
                      otp
                      autoFocus
                      value={otp}
                      onChange={(v) => {
                        setOtp(v);
                        setOtpError(null);
                      }}
                      onComplete={verifyOtp}
                    >
                      {Array.from({ length: 6 }, (_, i) => (
                        <PinInputField key={i} />
                      ))}
                    </PinInput>
                  </HStack>
                  {otpError ? (
                    <FormErrorMessage>{otpError}</FormErrorMessage>
                  ) : (
                    <Text fontSize="xs" color="muted" mt={2}>
                      Demo code: {DEMO_OTP}
                    </Text>
                  )}
                </FormControl>
                <Flex gap={2} mt={5}>
                  <Button onClick={() => verifyOtp(otp)} isDisabled={otp.length !== 6}>
                    Confirm payment
                  </Button>
                  <Button variant="ghost" onClick={() => setStage("form")}>
                    Use another card
                  </Button>
                </Flex>
              </Box>
            )}

            {stage === "transfer" && (
              <Box>
                <Stack spacing={0} borderWidth="1px" borderColor="line" borderRadius="xl" overflow="hidden">
                  <TransferRow label="Bank" value="Wema Bank" />
                  <TransferRow label="Account name" value="Balanceé Checkout" />
                  <TransferRow
                    label="Account number"
                    value={virtualAccount}
                    action={
                      <Button size="xs" variant="soft" leftIcon={accountCopy.hasCopied ? <FiCheck /> : <FiCopy />} onClick={accountCopy.onCopy}>
                        {accountCopy.hasCopied ? "Copied" : "Copy"}
                      </Button>
                    }
                  />
                  <TransferRow
                    label="Amount"
                    value={formatMoney(q.total)}
                    action={
                      <Button size="xs" variant="soft" leftIcon={amountCopy.hasCopied ? <FiCheck /> : <FiCopy />} onClick={amountCopy.onCopy}>
                        {amountCopy.hasCopied ? "Copied" : "Copy"}
                      </Button>
                    }
                  />
                </Stack>
                <HStack mt={3} fontSize="sm" color={secondsLeft < 300 ? "danger" : "muted"}>
                  <Icon as={FiClock} />
                  <Text>
                    Expires in {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")} · Ref {transferRef}
                  </Text>
                </HStack>
                <Flex gap={2} mt={5} direction={{ base: "column", sm: "row" }}>
                  <Button onClick={confirmTransfer} isDisabled={secondsLeft === 0}>
                    I&apos;ve sent the money
                  </Button>
                  <Button variant="ghost" onClick={() => setStage("form")}>
                    Pay another way
                  </Button>
                </Flex>
              </Box>
            )}

            {stage === "form" && payByCashbackOnly && (
              <Box>
                <Text fontSize="sm" mb={4}>
                  Your cashback covers this booking, so there&apos;s nothing to pay.
                </Text>
                <Button size="lg" w="full" onClick={() => finish({ method: "cashback" })}>
                  Confirm booking
                </Button>
              </Box>
            )}

            {stage === "form" && !payByCashbackOnly && (
              <Box>
                <Segmented<Method>
                  label="Payment method"
                  value={method}
                  onChange={(m) => {
                    setMethod(m);
                    setError(null);
                  }}
                  options={[
                    { value: "card", label: "Card" },
                    { value: "transfer", label: "Bank transfer" },
                  ]}
                />

                {method === "card" ? (
                  <Box mt={5}>
                    <FormControl isInvalid={cardTouched && !!cardErrors.number} mb={4}>
                      <FormLabel htmlFor="card-number">Card number</FormLabel>
                      <InputGroup>
                        <Input
                          id="card-number"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="0000 0000 0000 0000"
                          value={card.number}
                          onChange={(e) => setCard({ ...card, number: groupCard(e.target.value) })}
                          letterSpacing="0.04em"
                        />
                        <InputRightElement color="muted">
                          <FiCreditCard />
                        </InputRightElement>
                      </InputGroup>
                      <FormErrorMessage>{cardErrors.number}</FormErrorMessage>
                    </FormControl>
                    <SimpleGrid columns={2} spacing={3} mb={3}>
                      <FormControl isInvalid={cardTouched && !!cardErrors.expiry}>
                        <FormLabel htmlFor="card-expiry">Expiry</FormLabel>
                        <Input
                          id="card-expiry"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="MM/YY"
                          value={card.expiry}
                          onChange={(e) => {
                            const d = digits(e.target.value).slice(0, 4);
                            setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d });
                          }}
                        />
                        <FormErrorMessage>{cardErrors.expiry}</FormErrorMessage>
                      </FormControl>
                      <FormControl isInvalid={cardTouched && !!cardErrors.cvv}>
                        <FormLabel htmlFor="card-cvv">CVV</FormLabel>
                        <Input
                          id="card-cvv"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="123"
                          type="password"
                          value={card.cvv}
                          onChange={(e) => setCard({ ...card, cvv: digits(e.target.value).slice(0, 3) })}
                        />
                        <FormErrorMessage>{cardErrors.cvv}</FormErrorMessage>
                      </FormControl>
                    </SimpleGrid>

                    <Button size="xs" variant="ghost" onClick={testCards.onToggle} mb={2} px={1}>
                      {testCards.isOpen ? "Hide test cards" : "Show test cards"}
                    </Button>
                    <Collapse in={testCards.isOpen} animateOpacity>
                      <Stack spacing={1.5} mb={4}>
                        {TEST_CARDS.map((c) => (
                          <Flex
                            key={c.number}
                            as="button"
                            type="button"
                            onClick={() => setCard({ number: groupCard(c.number), expiry: "12/30", cvv: "408" })}
                            justify="space-between"
                            align="center"
                            gap={3}
                            p={2.5}
                            borderRadius="lg"
                            bg="surface.subtle"
                            textAlign="left"
                            _hover={{ bg: "surface.hover" }}
                          >
                            <Text fontSize="sm" fontFamily="mono">
                              {groupCard(c.number)}
                            </Text>
                            <Text fontSize="xs" color={c.result === "success" ? "positive" : "danger"}>
                              {c.note}
                            </Text>
                          </Flex>
                        ))}
                      </Stack>
                    </Collapse>

                    <Button size="lg" w="full" leftIcon={<FiLock />} onClick={payByCard}>
                      Pay {formatMoney(q.total)}
                    </Button>
                  </Box>
                ) : (
                  <Box mt={5}>
                    <Flex gap={3} p={3} borderRadius="lg" bg="surface.subtle" mb={4}>
                      <Icon as={FiHome} color="accent" mt={0.5} />
                      <Text fontSize="sm">
                        We&apos;ll give you an account number to send {formatMoney(q.total)} to from your banking app. Your booking is confirmed once the money arrives.
                      </Text>
                    </Flex>
                    <Button size="lg" w="full" onClick={startTransfer}>
                      Get account details
                    </Button>
                  </Box>
                )}
              </Box>
            )}
          </Panel>
        </Stack>

        {/* ---------- Summary ---------- */}
        <Panel title="Your booking" order={{ base: 1, lg: 2 }} pos={{ lg: "sticky" }} top={{ lg: "96px" }}>
          <Flex gap={3} mb={4}>
            <OfferArt category={offer.category} offerId={offer.id} size="sm" />
            <Box minW={0}>
              <Text fontWeight={650} noOfLines={1}>
                {offer.title}
              </Text>
              <Text fontSize="sm" color="muted" noOfLines={1}>
                {offer.merchant}
              </Text>
            </Box>
          </Flex>
          <SummaryRow label={offer.dateLabel} value={formatDate(date)} />
          <SummaryRow label={`${quantity} × ${formatMoney(offer.price)}`} value={formatMoney(q.subtotal)} />
          {q.discount > 0 && <SummaryRow label={`Promo ${promo}`} value={`−${formatMoney(q.discount)}`} tone="positive" />}
          {q.cashbackApplied > 0 && <SummaryRow label="Cashback used" value={`−${formatMoney(q.cashbackApplied)}`} tone="positive" />}
          <SummaryRow label="Service fee" value={formatMoney(q.fee)} />
          <Divider borderColor="line" my={2} />
          <Flex justify="space-between" align="baseline" py={1}>
            <Text fontWeight={650}>To pay</Text>
            <Text fontWeight={700} fontSize="xl">
              {formatMoney(q.total)}
            </Text>
          </Flex>
          <Box mt={4} p={3} borderRadius="xl" bg="hero.bg" color="white">
            <Flex justify="space-between" align="center">
              <Text fontSize="sm" color="hero.muted">
                You&apos;ll earn ({formatPercent(offer.cashbackRate)})
              </Text>
              <Text fontWeight={700} color="lime.400">
                {formatMoney(q.cashback)}
              </Text>
            </Flex>
            <Text fontSize="xs" color="hero.muted" mt={1}>
              Available on {formatDate(addDays(date, CLEARING_DAYS))}, {CLEARING_DAYS} days after your {offer.dateLabel.toLowerCase()}.
            </Text>
          </Box>
          <Button as={NextLink} href={`/explore/${offer.id}`} size="sm" variant="ghost" mt={3} w="full" isDisabled={busy}>
            Change date or quantity
          </Button>
        </Panel>
      </Grid>
    </Box>
  );
};

const SummaryRow = ({ label, value, tone }: { label: string; value: string; tone?: string }) => (
  <Flex justify="space-between" fontSize="sm" py={1} gap={3}>
    <Text color="muted">{label}</Text>
    <Text color={tone ?? "ink"} fontWeight={tone ? 600 : 400} textAlign="right">
      {value}
    </Text>
  </Flex>
);

const TransferRow = ({ label, value, action }: { label: string; value: string; action?: React.ReactNode }) => (
  <Flex justify="space-between" align="center" px={4} py={3} borderTopWidth="1px" borderColor="line" _first={{ borderTopWidth: 0 }} gap={3}>
    <Box>
      <Text fontSize="xs" color="muted">
        {label}
      </Text>
      <Text fontWeight={650} letterSpacing={label === "Account number" ? "0.06em" : undefined}>
        {value}
      </Text>
    </Box>
    {action}
  </Flex>
);

export default Checkout;
