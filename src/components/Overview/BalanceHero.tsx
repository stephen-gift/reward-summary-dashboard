"use client";

import { Box, Button, Flex, Grid, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { FiArrowUpRight, FiCompass } from "react-icons/fi";
import { InfoTip } from "@/components/Guide/InfoTip";
import { useWallet } from "@/hooks/useWallet";
import { formatDate, formatMoney } from "@/utils/formatAmount";
import { CLEARING_DAYS } from "@/utils/rewards";

/** Headline: what you can cash out now, and what's on the way. */
const BalanceHero = () => {
  const w = useWallet();

  return (
    <Box
      data-tour="balance"
      pos="relative"
      overflow="hidden"
      bg="hero.bg"
      color="white"
      borderRadius="2xl"
      p={{ base: 5, md: 7 }}
      _before={{
        content: '""',
        pos: "absolute",
        right: "-80px",
        top: "-120px",
        w: "320px",
        h: "320px",
        borderRadius: "full",
        bg: "radial-gradient(circle, rgba(200,241,105,0.28), rgba(200,241,105,0) 70%)",
      }}
    >
      <Flex direction={{ base: "column", md: "row" }} justify="space-between" gap={6} pos="relative">
        <Box>
          <Text fontSize="sm" color="hero.muted">
            Available to cash out{" "}
            <InfoTip label="available to cash out" dark>
              Cashback that has cleared. It clears {CLEARING_DAYS} days after the stay, flight or event you booked.
            </InfoTip>
          </Text>
          <Text as="p" fontSize={{ base: "4xl", md: "5xl" }} fontWeight={700} letterSpacing="-0.03em" lineHeight={1.1} mt={1} color="lime.400">
            {formatMoney(w.available)}
          </Text>
          <Text fontSize="sm" color="hero.muted" mt={2}>
            {w.nextRelease
              ? `${formatMoney(w.pending)} on the way · next ${formatMoney(w.nextRelease.amount)} on ${formatDate(w.nextRelease.date)}`
              : "No cashback waiting to clear."}
          </Text>
        </Box>

        <Flex gap={2.5} align={{ base: "stretch", md: "flex-start" }} direction={{ base: "column", sm: "row" }}>
          <Button variant="lime" rightIcon={<FiArrowUpRight />} as={NextLink} href="/wallet">
            Cash out
          </Button>
          <Button
            variant="outline"
            color="white"
            borderColor="whiteAlpha.400"
            _hover={{ bg: "whiteAlpha.100" }}
            _active={{ bg: "whiteAlpha.200" }}
            leftIcon={<FiCompass />}
            as={NextLink}
            href="/explore"
          >
            Explore deals
          </Button>
        </Flex>
      </Flex>

      <Grid
        templateColumns={{ base: "1fr 1fr", md: "repeat(3, max-content)" }}
        columnGap={{ base: 4, md: 12 }}
        rowGap={4}
        mt={8}
        pt={5}
        borderTopWidth="1px"
        borderColor="whiteAlpha.200"
        pos="relative"
      >
        <HeroFigure label="Pending" value={formatMoney(w.pending)} tip="Earned on bookings that haven't happened yet, or happened in the last few days." />
        <HeroFigure label="Lifetime earned" value={formatMoney(w.lifetime)} tip="All cashback from bookings you didn't cancel." />
        <HeroFigure label="Cashed out" value={formatMoney(w.withdrawn)} tip="Cashback you've sent to your bank." />
      </Grid>
    </Box>
  );
};

const HeroFigure = ({ label, value, tip }: { label: string; value: string; tip: string }) => (
  <Box>
    <Text fontSize="xs" color="hero.muted" letterSpacing="0.02em">
      {label}{" "}
      <InfoTip label={label.toLowerCase()} dark>
        {tip}
      </InfoTip>
    </Text>
    <Text fontSize="lg" fontWeight={650} mt={0.5}>
      {value}
    </Text>
  </Box>
);

export default BalanceHero;
