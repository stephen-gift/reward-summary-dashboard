"use client";

import { Box, Flex, Icon, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { FiArrowUpRight, FiShoppingBag, FiXCircle } from "react-icons/fi";
import { useNow } from "@/hooks/useNow";
import { formatDate, formatMoney } from "@/utils/formatAmount";
import { payoutState } from "@/utils/rewards";
import { useAppStore } from "../../../store";
import { PAYOUT_LABEL } from "../Bookings/labels";
import { Panel } from "../Panel";

type Item = { id: string; at: string; href: string; icon: typeof FiShoppingBag; title: string; detail: string; amount: string; tone: string };

/** Bookings and payouts together, newest first. */
const RecentActivity = () => {
  const orders = useAppStore((s) => s.orders);
  const payouts = useAppStore((s) => s.payouts);
  const { nowMs } = useNow(1000);

  const items: Item[] = [
    ...orders.map((o) => ({
      id: o.id,
      at: o.cancelledAt ?? o.createdAt,
      href: `/bookings/${o.id}`,
      icon: o.status === "cancelled" ? FiXCircle : FiShoppingBag,
      title: o.status === "cancelled" ? `Cancelled: ${o.title}` : o.title,
      detail: `${formatDate(o.cancelledAt ?? o.createdAt)} · paid ${formatMoney(o.charged)}`,
      amount: o.status === "cancelled" ? "Reversed" : `+${formatMoney(o.cashback)}`,
      tone: o.status === "cancelled" ? "muted" : "positive",
    })),
    ...payouts.map((p) => ({
      id: p.id,
      at: p.createdAt,
      href: "/wallet",
      icon: FiArrowUpRight,
      title: `Cash out to ${p.bankName}`,
      detail: `${formatDate(p.createdAt)} · ${PAYOUT_LABEL[payoutState(p, nowMs)].label}`,
      amount: `−${formatMoney(p.amount)}`,
      tone: "ink",
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  return (
    <Panel title="Recent activity">
      {items.map((it, i) => (
        <Flex key={it.id} as={NextLink} href={it.href} align="center" gap={3} py={3} borderTopWidth={i === 0 ? 0 : "1px"} borderColor="line" _hover={{ opacity: 0.8 }}>
          <Flex w={10} h={10} borderRadius="xl" bg="accent.subtle" color="accent" align="center" justify="center" flexShrink={0}>
            <Icon as={it.icon} boxSize="18px" />
          </Flex>
          <Box flex={1} minW={0}>
            <Text fontSize="sm" fontWeight={600} noOfLines={1}>
              {it.title}
            </Text>
            <Text fontSize="xs" color="muted" noOfLines={1}>
              {it.detail}
            </Text>
          </Box>
          <Text fontSize="sm" fontWeight={650} color={it.tone} whiteSpace="nowrap">
            {it.amount}
          </Text>
        </Flex>
      ))}
    </Panel>
  );
};

export default RecentActivity;
