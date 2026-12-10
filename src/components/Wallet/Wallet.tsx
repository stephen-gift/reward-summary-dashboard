"use client";

import {
  Box,
  Button,
  Flex,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  Grid,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  PinInput,
  PinInputField,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useState } from "react";
import { FiArrowRight, FiArrowUpRight, FiCheck, FiPlus, FiTrash2 } from "react-icons/fi";
import { DEMO_PIN } from "@/data/banks";
import { useNow } from "@/hooks/useNow";
import { useWallet } from "@/hooks/useWallet";
import { CURRENCY_SYMBOL, formatDate, formatMoney } from "@/utils/formatAmount";
import { MIN_CASHOUT, makeRef, payoutState, round2 } from "@/utils/rewards";
import { type BankAccount, type Payout, useAppStore } from "../../../store";
import { InfoTip } from "../Guide/InfoTip";
import { Notice } from "../Guide/Notice";
import { Panel } from "../Panel";
import { StatusChip } from "../ui/StatusChip";
import { PAYOUT_LABEL } from "../Bookings/labels";
import AddAccountModal from "./AddAccountModal";

const mask = (n: string) => `•••• ${n.slice(-4)}`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Balances, payout accounts, cash-out with PIN, and payout history. */
const Wallet = () => {
  const wallet = useWallet();
  const { nowMs } = useNow(1000);
  const accounts = useAppStore((s) => s.accounts);
  const payouts = useAppStore((s) => s.payouts);
  const requestPayout = useAppStore((s) => s.requestPayout);
  const removeAccount = useAppStore((s) => s.removeAccount);

  const [amount, setAmount] = useState("");
  const [touched, setTouched] = useState(false);
  const [accountId, setAccountId] = useState<string | null>(accounts[0]?.id ?? null);
  const account = accounts.find((a) => a.id === accountId) ?? null;

  const addAccount = useDisclosure();
  const review = useDisclosure();
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [lastPayoutId, setLastPayoutId] = useState<string | null>(null);

  const value = Number(amount) || 0;
  const amountError =
    !amount ? "Enter an amount" : value < MIN_CASHOUT ? `The minimum is ${formatMoney(MIN_CASHOUT)}` : value > wallet.available ? `You have ${formatMoney(wallet.available)} available` : null;
  const canCashOut = wallet.available >= MIN_CASHOUT;
  const lastPayout = payouts.find((p) => p.id === lastPayoutId);

  const openReview = () => {
    setTouched(true);
    if (amountError || !account) return;
    setPin("");
    setPinError(null);
    review.onOpen();
  };

  const send = async (code: string) => {
    if (!account) return;
    if (code !== DEMO_PIN) {
      setPinError(`Wrong PIN. In this demo the PIN is ${DEMO_PIN}.`);
      setPin("");
      return;
    }
    setSending(true);
    await wait(900);
    const payout: Payout = {
      id: `pay-${Date.now().toString(36)}`,
      ref: makeRef("PO"),
      amount: round2(value),
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      accountName: account.accountName,
      createdAt: new Date(nowMs).toISOString(),
    };
    requestPayout(payout);
    setSending(false);
    review.onClose();
    setLastPayoutId(payout.id);
    setAmount("");
    setTouched(false);
  };

  return (
    <Stack spacing={{ base: 4, md: 5 }}>
      {/* ---------- Balances ---------- */}
      <Box bg="hero.bg" color="white" borderRadius="2xl" p={{ base: 5, md: 7 }}>
        <Text fontSize="sm" color="hero.muted">
          Available to cash out{" "}
          <InfoTip label="available cashback" dark>
            Cashback that has cleared, minus what you&apos;ve cashed out or spent at checkout.
          </InfoTip>
        </Text>
        <Text fontSize={{ base: "4xl", md: "5xl" }} fontWeight={700} letterSpacing="-0.03em" color="lime.400" lineHeight={1.1} mt={1}>
          {formatMoney(wallet.available)}
        </Text>
        <SimpleGrid columns={{ base: 2, md: 3 }} spacing={4} mt={6} pt={5} borderTopWidth="1px" borderColor="whiteAlpha.200">
          <Figure
            label="Pending"
            value={formatMoney(wallet.pending)}
            note={wallet.nextRelease ? `${formatMoney(wallet.nextRelease.amount)} clears ${formatDate(wallet.nextRelease.date)}` : "Nothing waiting"}
          />
          <Figure label="Cashed out" value={formatMoney(wallet.withdrawn)} note={`${payouts.length} payout${payouts.length === 1 ? "" : "s"}`} />
          <Figure label="Used at checkout" value={formatMoney(wallet.usedAtCheckout)} note="Spent on bookings" />
        </SimpleGrid>
      </Box>

      <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.4fr) minmax(0, 1fr)" }} gap={{ base: 4, md: 5 }} alignItems="start">
        {/* ---------- Cash out ---------- */}
        <Panel data-tour="cashout" title="Cash out to your bank" description="Free, and usually arrives within minutes.">
          {lastPayout && (
            <Flex mb={5} p={4} borderRadius="xl" bg="accent.subtle" gap={3} align="center" role="status" aria-live="polite">
              {payoutState(lastPayout, nowMs) === "processing" ? <Spinner size="sm" color="accent" /> : <Icon as={FiCheck} color="accent" />}
              <Box flex={1}>
                <Text fontSize="sm" fontWeight={650}>
                  {payoutState(lastPayout, nowMs) === "processing"
                    ? `Sending ${formatMoney(lastPayout.amount)} to ${lastPayout.bankName}…`
                    : `${formatMoney(lastPayout.amount)} sent to ${lastPayout.bankName} ${mask(lastPayout.accountNumber)}`}
                </Text>
                <Text fontSize="xs" color="muted">
                  Ref {lastPayout.ref}
                </Text>
              </Box>
            </Flex>
          )}

          {!canCashOut ? (
            <Notice
              title={`You need at least ${formatMoney(MIN_CASHOUT)} available to cash out`}
              action={
                <Button as={NextLink} href="/explore" size="sm" rightIcon={<FiArrowRight />} flexShrink={0}>
                  Explore deals
                </Button>
              }
            >
              {wallet.pending > 0
                ? `${formatMoney(wallet.pending)} is pending and will clear after your bookings.`
                : "Book a deal to start earning cashback."}
            </Notice>
          ) : (
            <>
              <FormControl isInvalid={touched && !!amountError} mb={5}>
                <FormLabel htmlFor="amount">Amount</FormLabel>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none" color="muted" fontWeight={600}>
                    {CURRENCY_SYMBOL}
                  </InputLeftElement>
                  <Input
                    id="amount"
                    type="number"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    onBlur={() => setTouched(true)}
                    fontWeight={650}
                  />
                  <InputRightElement w="auto" pr={2}>
                    <Button size="xs" variant="soft" onClick={() => setAmount(String(Math.floor(wallet.available * 100) / 100))}>
                      Max
                    </Button>
                  </InputRightElement>
                </InputGroup>
                {touched && amountError ? (
                  <FormErrorMessage>{amountError}</FormErrorMessage>
                ) : (
                  <FormHelperText color="muted">Minimum {formatMoney(MIN_CASHOUT)}.</FormHelperText>
                )}
              </FormControl>

              <FormLabel as="p">To</FormLabel>
              <Stack spacing={2} mb={5} role="radiogroup" aria-label="Bank account">
                {accounts.map((a) => (
                  <AccountOption key={a.id} account={a} selected={a.id === accountId} onSelect={() => setAccountId(a.id)} />
                ))}
                <Button variant="soft" leftIcon={<FiPlus />} onClick={addAccount.onOpen} justifyContent="flex-start">
                  Add a bank account
                </Button>
              </Stack>

              <Button size="lg" w="full" rightIcon={<FiArrowUpRight />} onClick={openReview} isDisabled={!account}>
                {value > 0 ? `Cash out ${formatMoney(value)}` : "Cash out"}
              </Button>
            </>
          )}
        </Panel>

        {/* ---------- History ---------- */}
        <Panel title="Payouts">
          {payouts.length === 0 ? (
            <Text fontSize="sm" color="muted">
              Your payouts will show up here.
            </Text>
          ) : (
            payouts.map((p, i) => {
              const st = payoutState(p, nowMs);
              return (
                <Flex key={p.id} align="center" gap={3} py={3} borderTopWidth={i === 0 ? 0 : "1px"} borderColor="line">
                  <Box flex={1} minW={0}>
                    <Text fontSize="sm" fontWeight={600} noOfLines={1}>
                      {p.bankName} {mask(p.accountNumber)}
                    </Text>
                    <Text fontSize="xs" color="muted">
                      {formatDate(p.createdAt)} · {p.ref}
                    </Text>
                  </Box>
                  <Box textAlign="right">
                    <Text fontSize="sm" fontWeight={650}>
                      −{formatMoney(p.amount)}
                    </Text>
                    <StatusChip tone={PAYOUT_LABEL[st].tone}>{PAYOUT_LABEL[st].label}</StatusChip>
                  </Box>
                </Flex>
              );
            })
          )}

          {accounts.length > 0 && (
            <Box mt={5} pt={4} borderTopWidth="1px" borderColor="line">
              <Text fontSize="sm" fontWeight={650} mb={2}>
                Saved accounts
              </Text>
              {accounts.map((a) => (
                <Flex key={a.id} align="center" justify="space-between" py={1.5}>
                  <Text fontSize="sm">
                    {a.bankName} {mask(a.accountNumber)}
                  </Text>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    color="danger"
                    aria-label={`Remove ${a.bankName} ${mask(a.accountNumber)}`}
                    icon={<FiTrash2 />}
                    onClick={() => {
                      removeAccount(a.id);
                      if (accountId === a.id) setAccountId(accounts.find((x) => x.id !== a.id)?.id ?? null);
                    }}
                  />
                </Flex>
              ))}
            </Box>
          )}
        </Panel>
      </Grid>

      <AddAccountModal isOpen={addAccount.isOpen} onClose={addAccount.onClose} onAdded={(a) => setAccountId(a.id)} />

      {/* ---------- Review and PIN ---------- */}
      <Modal isOpen={review.isOpen} onClose={sending ? () => {} : review.onClose} isCentered>
        <ModalOverlay />
        <ModalContent mx={4}>
          <ModalHeader fontSize="lg">Confirm cash out</ModalHeader>
          {!sending && <ModalCloseButton />}
          <ModalBody>
            <Text fontSize="3xl" fontWeight={700} letterSpacing="-0.02em">
              {formatMoney(value)}
            </Text>
            {account && (
              <Box mt={3} p={3} borderRadius="lg" bg="surface.subtle" fontSize="sm">
                <Text fontWeight={650}>{account.accountName}</Text>
                <Text color="muted">
                  {account.bankName} · {account.accountNumber}
                </Text>
              </Box>
            )}
            <Flex justify="space-between" fontSize="sm" mt={3}>
              <Text color="muted">Fee</Text>
              <Text>Free</Text>
            </Flex>

            <FormControl isInvalid={!!pinError} mt={5}>
              <FormLabel>Transaction PIN</FormLabel>
              <HStack>
                <PinInput mask autoFocus value={pin} onChange={(v) => { setPin(v); setPinError(null); }} onComplete={send} isDisabled={sending}>
                  {Array.from({ length: 4 }, (_, i) => (
                    <PinInputField key={i} />
                  ))}
                </PinInput>
                {sending && <Spinner size="sm" color="accent" ml={2} />}
              </HStack>
              {pinError ? (
                <FormErrorMessage>{pinError}</FormErrorMessage>
              ) : (
                <FormHelperText color="muted">Demo PIN: {DEMO_PIN}</FormHelperText>
              )}
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={review.onClose} isDisabled={sending}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Stack>
  );
};

const Figure = ({ label, value, note }: { label: string; value: string; note: string }) => (
  <Box>
    <Text fontSize="xs" color="hero.muted">
      {label}
    </Text>
    <Text fontSize="lg" fontWeight={650}>
      {value}
    </Text>
    <Text fontSize="xs" color="hero.muted">
      {note}
    </Text>
  </Box>
);

const AccountOption = ({ account, selected, onSelect }: { account: BankAccount; selected: boolean; onSelect: () => void }) => (
  <Flex
    as="button"
    type="button"
    role="radio"
    aria-checked={selected}
    onClick={onSelect}
    align="center"
    gap={3}
    p={3}
    borderRadius="lg"
    borderWidth="1px"
    borderColor={selected ? "accent" : "line"}
    bg={selected ? "accent.subtle" : "surface"}
    textAlign="left"
    _focusVisible={{ boxShadow: "0 0 0 3px var(--chakra-colors-brand-300)", outline: "none" }}
  >
    <Flex w={5} h={5} borderRadius="full" borderWidth="2px" borderColor={selected ? "accent" : "line"} align="center" justify="center" flexShrink={0}>
      {selected && <Box w={2.5} h={2.5} borderRadius="full" bg="accent" />}
    </Flex>
    <Box>
      <Text fontSize="sm" fontWeight={650}>
        {account.accountName}
      </Text>
      <Text fontSize="xs" color="muted">
        {account.bankName} · {mask(account.accountNumber)}
      </Text>
    </Box>
  </Flex>
);

export default Wallet;
