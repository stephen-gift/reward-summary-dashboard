"use client";

import {
  Box,
  Button,
  Divider,
  Flex,
  FormControl,
  FormHelperText,
  FormLabel,
  Grid,
  HStack,
  Icon,
  IconButton,
  Input,
  List,
  ListItem,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiArrowLeft, FiCheck, FiClock, FiMapPin, FiMinus, FiPlus } from "react-icons/fi";
import { offerById } from "@/data/offers";
import { useNow } from "@/hooks/useNow";
import { formatDate, formatMoney } from "@/utils/formatAmount";
import { CLEARING_DAYS, addDays, formatPercent, quote } from "@/utils/rewards";
import { Panel } from "../Panel";
import { OfferArt } from "../ui/OfferArt";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** One deal: what it is, and a booking box with a live price and cashback. */
const OfferDetail = ({ id }: { id: string }) => {
  const offer = offerById(id);
  const router = useRouter();
  const { today } = useNow();
  const earliest = offer ? addDays(today, offer.leadDays) : today;
  const [date, setDate] = useState(earliest);
  const [quantity, setQuantity] = useState(1);

  if (!offer) {
    return (
      <Panel title="This deal isn't available">
        <Button as={NextLink} href="/explore" leftIcon={<FiArrowLeft />}>
          Back to Explore
        </Button>
      </Panel>
    );
  }

  const q = quote({ price: offer.price, quantity, rate: offer.cashbackRate });
  const dateValid = date >= earliest;
  const release = addDays(date, CLEARING_DAYS);

  return (
    <Box>
      <Button as={NextLink} href="/explore" variant="ghost" size="sm" leftIcon={<FiArrowLeft />} mb={3} ml={-2}>
        All deals
      </Button>

      <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.4fr) minmax(0, 1fr)" }} gap={{ base: 4, md: 5 }} alignItems="start">
        <Panel p={{ base: 3, md: 4 }}>
          <OfferArt category={offer.category} offerId={offer.id} size="lg" priority />
          <Box px={{ base: 1, md: 2 }} pt={4} pb={2}>
            <Text fontSize="sm" color="muted">
              {offer.merchant}
            </Text>
            <Text as="h2" fontSize={{ base: "xl", md: "2xl" }} fontWeight={700} letterSpacing="-0.02em" mt={0.5}>
              {offer.title}
            </Text>
            <HStack spacing={1.5} color="muted" fontSize="sm" mt={1}>
              <Icon as={FiMapPin} />
              <Text>{offer.location}</Text>
            </HStack>
            <Text mt={4}>{offer.description}</Text>
            <Text fontWeight={650} fontSize="sm" mt={5} mb={2}>
              Included
            </Text>
            <List spacing={1.5}>
              {offer.includes.map((item) => (
                <ListItem key={item} display="flex" alignItems="center" gap={2} fontSize="sm">
                  <Icon as={FiCheck} color="accent" />
                  {item}
                </ListItem>
              ))}
            </List>
          </Box>
        </Panel>

        <Panel title="Book this deal" pos={{ lg: "sticky" }} top={{ lg: "96px" }}>
          <Flex align="center" justify="space-between" p={3} mb={5} borderRadius="xl" bg="hero.bg" color="white">
            <Text fontSize="sm" color="hero.muted">
              Cashback on this deal
            </Text>
            <Text fontWeight={700} color="lime.400">
              {formatPercent(offer.cashbackRate)}
            </Text>
          </Flex>

          <FormControl mb={4} isInvalid={!dateValid}>
            <FormLabel htmlFor="service-date">{offer.dateLabel}</FormLabel>
            <Input id="service-date" type="date" min={earliest} value={date} onChange={(e) => setDate(e.target.value)} />
            <FormHelperText color={dateValid ? "muted" : "danger"}>
              {dateValid ? `Earliest: ${formatDate(earliest)}` : `Pick ${formatDate(earliest)} or later`}
            </FormHelperText>
          </FormControl>

          <FormControl mb={5}>
            <FormLabel as="p" id="qty-label">
              {offer.unit.charAt(0).toUpperCase() + offer.unit.slice(1)}s
            </FormLabel>
            <HStack role="group" aria-labelledby="qty-label">
              <IconButton
                aria-label={`One fewer ${offer.unit}`}
                icon={<FiMinus />}
                variant="soft"
                onClick={() => setQuantity((n) => Math.max(1, n - 1))}
                isDisabled={quantity <= 1}
              />
              <Text minW={10} textAlign="center" fontWeight={700} fontSize="lg" aria-live="polite">
                {quantity}
              </Text>
              <IconButton
                aria-label={`One more ${offer.unit}`}
                icon={<FiPlus />}
                variant="soft"
                onClick={() => setQuantity((n) => Math.min(offer.maxQuantity, n + 1))}
                isDisabled={quantity >= offer.maxQuantity}
              />
              <Text fontSize="sm" color="muted" pl={2}>
                × {formatMoney(offer.price)}
              </Text>
            </HStack>
          </FormControl>

          <Flex justify="space-between" fontSize="sm" py={1}>
            <Text color="muted">{plural(quantity, offer.unit)}</Text>
            <Text>{formatMoney(q.subtotal)}</Text>
          </Flex>
          <Flex justify="space-between" fontSize="sm" py={1}>
            <Text color="muted">Service fee</Text>
            <Text>{formatMoney(q.fee)}</Text>
          </Flex>
          <Divider borderColor="line" my={2} />
          <Flex justify="space-between" py={1}>
            <Text fontWeight={650}>Total</Text>
            <Text fontWeight={700} fontSize="lg">
              {formatMoney(q.total)}
            </Text>
          </Flex>

          <Flex gap={3} mt={4} p={3} borderRadius="xl" bg="accent.subtle">
            <Icon as={FiClock} color="accent" mt={0.5} flexShrink={0} />
            <Text fontSize="sm">
              You&apos;ll earn <b>{formatMoney(q.cashback)}</b>. It shows as pending, then becomes available on{" "}
              <b>{formatDate(release)}</b>, {CLEARING_DAYS} days after your {offer.dateLabel.toLowerCase()}.
            </Text>
          </Flex>

          <Button
            size="lg"
            w="full"
            mt={5}
            isDisabled={!dateValid}
            onClick={() => router.push(`/checkout?offer=${offer.id}&qty=${quantity}&date=${date}`)}
          >
            Continue to checkout
          </Button>
          <Text fontSize="xs" color="muted" textAlign="center" mt={2}>
            Free cancellation until the day before.
          </Text>
        </Panel>
      </Grid>
    </Box>
  );
};

export default OfferDetail;
