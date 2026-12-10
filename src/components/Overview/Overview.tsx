"use client";

import { Box, Button, Flex, Grid, GridItem, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import HowItWorks from "@/components/Guide/HowItWorks";
import { OfferCard } from "@/components/Explore/OfferCard";
import { OFFERS } from "@/data/offers";
import { useNow } from "@/hooks/useNow";
import { RANGES, splitByRange, type Range } from "@/utils/rewards";
import { useAppStore } from "../../../store";
import BalanceHero from "./BalanceHero";
import CategoryChart from "./CategoryChart";
import EarningsChart from "./EarningsChart";
import OnTheWay from "./OnTheWay";
import RecentActivity from "./RecentActivity";
import { Segmented } from "./Segmented";
import StatCards from "./StatCards";

const TOP_DEALS = [...OFFERS].sort((a, b) => b.cashbackRate - a.cashbackRate).slice(0, 3);

const Overview = () => {
  const orders = useAppStore((s) => s.orders);
  const { today } = useNow();
  const [range, setRange] = useState<Range>("6m");
  const { current, previous } = splitByRange(orders, range, today);
  const periodName = { "3m": "3 months", "6m": "6 months", "12m": "12 months", all: "" }[range];

  return (
    <Stack spacing={{ base: 4, md: 5 }}>
      <HowItWorks />
      <BalanceHero />

      <Grid templateColumns={{ base: "1fr", lg: "repeat(2, minmax(0, 1fr))" }} gap={{ base: 4, md: 5 }}>
        <OnTheWay />
        <RecentActivity />
      </Grid>

      <Flex justify="space-between" align="center" gap={3} wrap="wrap" pt={2}>
        <Box>
          <Text fontWeight={650}>{range === "all" ? "All time" : `Last ${periodName}`}</Text>
          <Text fontSize="xs" color="muted">
            {range === "all" ? "Everything you've booked." : `Bookings made in this period, compared with the ${periodName} before.`}
          </Text>
        </Box>
        <Box w={{ base: "full", sm: "240px" }}>
          <Segmented<Range> label="Time period" value={range} onChange={setRange} options={RANGES.map((r) => ({ value: r.value, label: r.label }))} />
        </Box>
      </Flex>

      <StatCards orders={current} previous={previous} />
      <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" }} gap={{ base: 4, md: 5 }}>
        <GridItem minW={0}>
          <EarningsChart orders={current} />
        </GridItem>
        <GridItem minW={0}>
          <CategoryChart orders={current} />
        </GridItem>
      </Grid>

      <Box pt={2}>
        <Flex justify="space-between" align="center" mb={3}>
          <Text fontWeight={650}>Top cashback deals</Text>
          <Button as={NextLink} href="/explore" size="sm" variant="ghost" rightIcon={<FiArrowRight />}>
            See all
          </Button>
        </Flex>
        <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} spacing={{ base: 3, md: 4 }}>
          {TOP_DEALS.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </SimpleGrid>
      </Box>
    </Stack>
  );
};

export default Overview;
