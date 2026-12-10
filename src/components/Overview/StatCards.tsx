"use client";

import { Box, Flex, Icon, SimpleGrid, Text } from "@chakra-ui/react";
import type { IconType } from "react-icons";
import { FiCalendar, FiCreditCard, FiTrendingUp } from "react-icons/fi";
import { formatMoney } from "@/utils/formatAmount";
import { totals } from "@/utils/rewards";
import type { Order } from "../../../store";
import GoalCard from "./GoalCard";

const changeNote = (now: number, before: number | null) => {
  if (before === null) return { note: "All time", tone: undefined };
  if (before === 0) return { note: now > 0 ? "None in the period before" : "No bookings yet", tone: undefined };
  const pct = ((now - before) / before) * 100;
  return { note: `${pct >= 0 ? "+" : ""}${pct.toFixed(0)}% vs before`, tone: pct < 0 ? ("danger" as const) : ("positive" as const) };
};

/** Figures for bookings made in the chosen range, each compared with the period before. */
const StatCards = ({ orders, previous }: { orders: Order[]; previous: Order[] | null }) => {
  const now = totals(orders);
  const before = previous ? totals(previous) : null;

  return (
    <SimpleGrid columns={{ base: 2, xl: 4 }} spacing={{ base: 3, md: 4 }}>
      <StatCard icon={FiTrendingUp} label="Cashback earned" value={formatMoney(now.cashback)} {...changeNote(now.cashback, before?.cashback ?? null)} />
      <StatCard icon={FiCreditCard} label="Spent on bookings" value={formatMoney(now.spend)} {...changeNote(now.spend, before?.spend ?? null)} />
      <StatCard
        icon={FiCalendar}
        label="Bookings"
        value={String(now.count)}
        note={now.spend > 0 ? `Avg. ${((now.cashback / now.spend) * 100).toFixed(1)}% back` : "No bookings yet"}
      />
      <GoalCard />
    </SimpleGrid>
  );
};

type StatCardProps = { icon: IconType; label: string; value: string; note: string; tone?: "positive" | "danger" };

const StatCard = ({ icon, label, value, note, tone }: StatCardProps) => (
  <Box bg="surface" borderWidth="1px" borderColor="line" borderRadius="2xl" boxShadow="card" p={{ base: 4, md: 5 }} minW={0}>
    <Flex justify="space-between" align="center">
      <Text fontSize="sm" color="muted">
        {label}
      </Text>
      <Flex w={8} h={8} borderRadius="lg" bg="accent.subtle" color="accent" align="center" justify="center" display={{ base: "none", sm: "flex" }}>
        <Icon as={icon} boxSize={4} />
      </Flex>
    </Flex>
    <Text fontSize={{ base: "lg", md: "2xl" }} fontWeight={700} letterSpacing="-0.02em" mt={2} noOfLines={1}>
      {value}
    </Text>
    <Text fontSize="xs" mt={1} color={tone ?? "muted"} fontWeight={tone ? 600 : 400}>
      {note}
    </Text>
  </Box>
);

export default StatCards;
