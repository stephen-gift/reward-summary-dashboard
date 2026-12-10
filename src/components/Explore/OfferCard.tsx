import { Box, Flex, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import type { Offer } from "@/data/offers";
import { formatMoney } from "@/utils/formatAmount";
import { formatPercent } from "@/utils/rewards";
import { OfferArt } from "../ui/OfferArt";

/** A deal in the catalogue. The whole card links to its page. */
export const OfferCard = ({ offer }: { offer: Offer }) => (
  <Box
    as={NextLink}
    href={`/explore/${offer.id}`}
    display="block"
    bg="surface"
    borderWidth="1px"
    borderColor="line"
    borderRadius="2xl"
    boxShadow="card"
    p={3}
    transition="transform 0.15s, box-shadow 0.15s, border-color 0.15s"
    _hover={{ transform: "translateY(-2px)", borderColor: "muted" }}
    _focusVisible={{ boxShadow: "0 0 0 3px var(--chakra-colors-brand-300)", outline: "none" }}
  >
    <Box pos="relative">
      <OfferArt category={offer.category} offerId={offer.id} />
      <Box pos="absolute" top={2.5} left={2.5} px={2.5} py={1} borderRadius="full" bg="hero.bg" color="lime.400" fontSize="xs" fontWeight={700}>
        {formatPercent(offer.cashbackRate)} cashback
      </Box>
    </Box>
    <Box px={1.5} pt={3} pb={1}>
      <Text fontSize="xs" color="muted" noOfLines={1}>
        {offer.merchant} · {offer.location}
      </Text>
      <Text fontWeight={650} mt={0.5} noOfLines={1}>
        {offer.title}
      </Text>
      <Flex align="baseline" gap={1} mt={2}>
        <Text fontWeight={700}>{formatMoney(offer.price)}</Text>
        <Text fontSize="sm" color="muted">
          / {offer.unit}
        </Text>
      </Flex>
      <Text fontSize="xs" color="positive" fontWeight={600} mt={0.5}>
        Earn {formatMoney(offer.price * offer.cashbackRate)} back per {offer.unit}
      </Text>
    </Box>
  </Box>
);
