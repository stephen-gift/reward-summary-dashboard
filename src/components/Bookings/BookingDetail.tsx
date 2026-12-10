"use client";

import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  Button,
  Divider,
  Flex,
  Grid,
  Icon,
  Stack,
  Text,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";
import { FiArrowLeft, FiCheck, FiPrinter, FiRepeat, FiX } from "react-icons/fi";
import { useNow } from "@/hooks/useNow";
import { formatDate, formatMoney } from "@/utils/formatAmount";
import { CLEARING_DAYS, canCancel, cashbackReleaseDate, cashbackState, daysBetween, formatPercent, orderState } from "@/utils/rewards";
import { useAppStore } from "../../../store";
import { SuccessCard } from "../Guide/SuccessCard";
import { Panel } from "../Panel";
import { OfferArt } from "../ui/OfferArt";
import { StatusChip } from "../ui/StatusChip";
import { CASHBACK_LABEL, ORDER_LABEL, paymentLabel } from "./labels";

type StepState = "done" | "current" | "todo" | "cancelled";

/** A booking's receipt, cashback timeline and cancellation. */
const BookingDetail = ({ id }: { id: string }) => {
  const order = useAppStore((s) => s.orders.find((o) => o.id === id));
  const cancelOrder = useAppStore((s) => s.cancelOrder);
  const { today, nowMs } = useNow();
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const confirm = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const justPaid = params.get("new") === "1";

  if (!order) {
    return (
      <Panel title="Booking not found" description="It may have been made in another browser, or the demo data was reset.">
        <Button as={NextLink} href="/bookings" leftIcon={<FiArrowLeft />}>
          All bookings
        </Button>
      </Panel>
    );
  }

  const state = orderState(order, today);
  const cb = cashbackState(order, today);
  const release = cashbackReleaseDate(order);
  const cancelled = order.status === "cancelled";

  const steps: { title: string; detail: string; state: StepState }[] = [
    { title: "Paid", detail: formatDate(order.createdAt), state: "done" },
    cancelled
      ? { title: "Cancelled and refunded", detail: `${formatDate(order.cancelledAt ?? today)} · cashback reversed`, state: "cancelled" }
      : {
          title: order.dateLabel,
          detail: formatDate(order.serviceDate),
          state: state === "completed" ? "done" : "current",
        },
    {
      title: "Cashback available",
      detail: cancelled
        ? "Won't be paid"
        : cb === "available"
          ? `${formatDate(release)} · ready to cash out`
          : `${formatDate(release)} · in ${daysBetween(today, release)} day${daysBetween(today, release) === 1 ? "" : "s"}`,
      state: cancelled ? "cancelled" : cb === "available" ? "done" : state === "completed" ? "current" : "todo",
    },
  ];

  const doCancel = () => {
    cancelOrder(order.id, new Date(nowMs).toISOString());
    confirm.onClose();
    toast({
      title: "Booking cancelled",
      description: `${formatMoney(order.charged)} will be refunded to your ${order.payment.method === "card" ? "card" : "account"}.`,
      status: "info",
      duration: 4000,
      position: "bottom-right",
    });
    router.replace(`/bookings/${order.id}`);
  };

  return (
    <Box>
      <Button as={NextLink} href="/bookings" variant="ghost" size="sm" leftIcon={<FiArrowLeft />} mb={3} ml={-2}>
        All bookings
      </Button>

      {justPaid && !cancelled && (
        <Box mb={{ base: 4, md: 5 }}>
          <SuccessCard
            title={`Payment successful · ${order.ref}`}
            amount={formatMoney(order.charged)}
            actions={
              <>
                <Button as={NextLink} href="/" variant="lime">
                  Go to overview
                </Button>
                <Button as={NextLink} href="/explore" variant="outline" color="white" borderColor="whiteAlpha.400" _hover={{ bg: "whiteAlpha.100" }}>
                  Book something else
                </Button>
              </>
            }
          >
            Your booking with {order.merchant} is confirmed. {formatMoney(order.cashback)} cashback is now pending and becomes available on{" "}
            {formatDate(release)}.
          </SuccessCard>
        </Box>
      )}

      <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.4fr) minmax(0, 1fr)" }} gap={{ base: 4, md: 5 }} alignItems="start">
        <Stack spacing={{ base: 4, md: 5 }}>
          <Panel>
            <Flex gap={4} align="center">
              <OfferArt category={order.category} offerId={order.offerId} size="sm" w={14} h={14} />
              <Box minW={0} flex={1}>
                <Text fontSize="sm" color="muted" noOfLines={1}>
                  {order.merchant} · {order.location}
                </Text>
                <Text as="h2" fontSize="xl" fontWeight={700} letterSpacing="-0.02em" noOfLines={2}>
                  {order.title}
                </Text>
              </Box>
            </Flex>
            <Flex gap={2} mt={4} wrap="wrap">
              <StatusChip tone={ORDER_LABEL[state].tone}>{ORDER_LABEL[state].label}</StatusChip>
              <StatusChip tone={CASHBACK_LABEL[cb].tone}>Cashback {CASHBACK_LABEL[cb].label.toLowerCase()}</StatusChip>
            </Flex>
          </Panel>

          <Panel title="Cashback timeline" description={`Cashback clears ${CLEARING_DAYS} days after your ${order.dateLabel.toLowerCase()}, in case of refunds or no-shows.`}>
            <Box as="ol" listStyleType="none">
              {steps.map((s, i) => (
                <Flex as="li" key={s.title} gap={3} pos="relative" pb={i === steps.length - 1 ? 0 : 5}>
                  {i < steps.length - 1 && <Box pos="absolute" left="13px" top="28px" bottom="0" w="2px" bg={s.state === "done" ? "accent" : "line"} />}
                  <Flex
                    w={7}
                    h={7}
                    borderRadius="full"
                    flexShrink={0}
                    align="center"
                    justify="center"
                    bg={s.state === "done" ? "accent" : s.state === "cancelled" ? "danger" : "surface"}
                    borderWidth={s.state === "done" || s.state === "cancelled" ? 0 : "2px"}
                    borderColor={s.state === "current" ? "accent" : "line"}
                    color="white"
                  >
                    {s.state === "done" && <Icon as={FiCheck} boxSize={3.5} strokeWidth={3} />}
                    {s.state === "cancelled" && <Icon as={FiX} boxSize={3.5} strokeWidth={3} />}
                    {s.state === "current" && <Box w={2} h={2} borderRadius="full" bg="accent" />}
                  </Flex>
                  <Box pt={0.5}>
                    <Text fontWeight={600} fontSize="sm" color={s.state === "todo" ? "muted" : "ink"}>
                      {s.title}
                    </Text>
                    <Text fontSize="sm" color="muted">
                      {s.detail}
                    </Text>
                  </Box>
                </Flex>
              ))}
            </Box>
          </Panel>
        </Stack>

        <Panel title="Receipt" action={<Text fontSize="sm" fontFamily="mono" color="muted">{order.ref}</Text>}>
          <Row label={order.dateLabel} value={formatDate(order.serviceDate)} />
          <Row label={`${order.quantity} × ${formatMoney(order.unitPrice)}`} value={formatMoney(order.subtotal)} />
          {order.discount > 0 && <Row label={`Promo ${order.promoCode}`} value={`−${formatMoney(order.discount)}`} />}
          {order.cashbackApplied > 0 && <Row label="Cashback used" value={`−${formatMoney(order.cashbackApplied)}`} />}
          <Row label="Service fee" value={formatMoney(order.fee)} />
          <Divider borderColor="line" my={2} />
          <Row label="Paid" value={formatMoney(order.charged)} strong />
          <Row label="Payment" value={paymentLabel(order.payment)} />
          <Row label="Booked" value={formatDate(order.createdAt)} />
          <Box mt={4} p={3} borderRadius="xl" bg="hero.bg" color="white">
            <Flex justify="space-between">
              <Text fontSize="sm" color="hero.muted">
                Cashback ({formatPercent(order.cashbackRate)})
              </Text>
              <Text fontWeight={700} color="lime.400" textDecoration={cancelled ? "line-through" : undefined}>
                {formatMoney(order.cashback)}
              </Text>
            </Flex>
          </Box>

          <Stack spacing={2} mt={4}>
            <Button as={NextLink} href={`/explore/${order.offerId}`} variant="soft" leftIcon={<FiRepeat />}>
              Book again
            </Button>
            <Button variant="ghost" leftIcon={<FiPrinter />} onClick={() => window.print()}>
              Print receipt
            </Button>
            {canCancel(order, today) && (
              <Button variant="ghost" color="danger" onClick={confirm.onOpen}>
                Cancel booking
              </Button>
            )}
          </Stack>
        </Panel>
      </Grid>

      <AlertDialog isOpen={confirm.isOpen} leastDestructiveRef={cancelRef} onClose={confirm.onClose} isCentered>
        <AlertDialogOverlay>
          <AlertDialogContent mx={4} bg="surface" borderRadius="2xl">
            <AlertDialogHeader fontSize="lg">Cancel this booking?</AlertDialogHeader>
            <AlertDialogBody color="muted" fontSize="sm">
              You&apos;ll get {formatMoney(order.charged)} back{order.cashbackApplied > 0 ? `, plus ${formatMoney(order.cashbackApplied)} cashback returned to your wallet` : ""}. The{" "}
              {formatMoney(order.cashback)} cashback this booking would have earned is cancelled.
            </AlertDialogBody>
            <AlertDialogFooter gap={2}>
              <Button ref={cancelRef} variant="ghost" onClick={confirm.onClose}>
                Keep booking
              </Button>
              <Button colorScheme="red" onClick={doCancel}>
                Cancel booking
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
};

const Row = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <Flex justify="space-between" py={1} gap={3} fontSize={strong ? "md" : "sm"}>
    <Text color={strong ? "ink" : "muted"} fontWeight={strong ? 650 : 400}>
      {label}
    </Text>
    <Text fontWeight={strong ? 700 : 500} textAlign="right">
      {value}
    </Text>
  </Flex>
);

export default BookingDetail;
