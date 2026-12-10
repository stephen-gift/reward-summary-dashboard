"use client";

import { Box, Button, Flex, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { useNow } from "@/hooks/useNow";
import { formatDate, formatMoney } from "@/utils/formatAmount";
import { cashbackReleaseDate, cashbackState, daysBetween } from "@/utils/rewards";
import { useAppStore } from "../../../store";
import { Panel } from "../Panel";
import { OfferArt } from "../ui/OfferArt";

/** Pending cashback, soonest first, with how long each one has left. */
const OnTheWay = () => {
  const orders = useAppStore((s) => s.orders);
  const { today } = useNow();
  const pending = orders
    .filter((o) => cashbackState(o, today) === "pending")
    .sort((a, b) => a.serviceDate.localeCompare(b.serviceDate))
    .slice(0, 5);

  return (
    <Panel data-tour="on-the-way" title="Cashback on the way" description="Pending until a few days after each booking.">
      {pending.length === 0 ? (
        <Box textAlign="center" py={6}>
          <Text fontSize="sm" color="muted" mb={3}>
            Nothing pending. Book a deal to earn more.
          </Text>
          <Button as={NextLink} href="/explore" size="sm">
            Explore deals
          </Button>
        </Box>
      ) : (
        pending.map((o, i) => {
          const days = daysBetween(today, cashbackReleaseDate(o));
          return (
            <Flex
              key={o.id}
              as={NextLink}
              href={`/bookings/${o.id}`}
              align="center"
              gap={3}
              py={3}
              borderTopWidth={i === 0 ? 0 : "1px"}
              borderColor="line"
              _hover={{ opacity: 0.8 }}
            >
              <OfferArt category={o.category} offerId={o.offerId} size="sm" />
              <Box flex={1} minW={0}>
                <Text fontSize="sm" fontWeight={600} noOfLines={1}>
                  {o.title}
                </Text>
                <Text fontSize="xs" color="muted">
                  {today <= o.serviceDate ? `${o.dateLabel} ${formatDate(o.serviceDate)}` : `Clears ${formatDate(cashbackReleaseDate(o))}`}
                </Text>
              </Box>
              <Box textAlign="right">
                <Text fontSize="sm" fontWeight={650} color="positive">
                  +{formatMoney(o.cashback)}
                </Text>
                <Text fontSize="xs" color="muted">
                  in {days} day{days === 1 ? "" : "s"}
                </Text>
              </Box>
            </Flex>
          );
        })
      )}
      {pending.length > 0 && (
        <Button as={NextLink} href="/bookings" size="sm" variant="ghost" rightIcon={<FiArrowRight />} mt={2}>
          All bookings
        </Button>
      )}
    </Panel>
  );
};

export default OnTheWay;
