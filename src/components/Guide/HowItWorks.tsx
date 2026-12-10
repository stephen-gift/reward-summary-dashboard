"use client";

import { Box, Button, CloseButton, Flex, Heading, Icon, SimpleGrid, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import type { IconType } from "react-icons";
import { FiClock, FiCompass, FiSend } from "react-icons/fi";
import { CLEARING_DAYS, MIN_CASHOUT } from "@/utils/rewards";
import { formatMoney } from "@/utils/formatAmount";
import { useAppStore } from "../../../store";

const STEPS: { icon: IconType; title: string; body: string }[] = [
  {
    icon: FiCompass,
    title: "Book a deal",
    body: "Hotels, flights, events and more. Each merchant pays a set cashback rate, shown on every deal.",
  },
  {
    icon: FiClock,
    title: "Cashback clears",
    body: `It shows as pending, then becomes available ${CLEARING_DAYS} days after your stay or event.`,
  },
  {
    icon: FiSend,
    title: "Cash out or spend it",
    body: `Send it to your bank from ${formatMoney(MIN_CASHOUT)}, or use it to pay for your next booking.`,
  },
];

/** First-visit guide on the Overview. Can be reopened from the account menu. */
const HowItWorks = () => {
  const dismissed = useAppStore((s) => s.guideDismissed);
  const setDismissed = useAppStore((s) => s.setGuideDismissed);
  if (dismissed) return null;

  return (
    <Box as="section" aria-labelledby="how-it-works" bg="surface" borderWidth="1px" borderColor="line" borderRadius="2xl" p={{ base: 4, md: 6 }} boxShadow="card">
      <Flex justify="space-between" align="flex-start" mb={4}>
        <Box>
          <Text fontSize="xs" fontWeight={650} color="accent" letterSpacing="0.06em" textTransform="uppercase">
            New here?
          </Text>
          <Heading id="how-it-works" as="h2" fontSize="lg" fontWeight={700} mt={1}>
            How Balanceé works
          </Heading>
        </Box>
        <CloseButton size="sm" aria-label="Close the guide" onClick={() => setDismissed(true)} />
      </Flex>

      <SimpleGrid as="ol" listStyleType="none" columns={{ base: 1, md: 3 }} spacing={{ base: 3, md: 4 }}>
        {STEPS.map((step, i) => (
          <Flex as="li" key={step.title} gap={3} p={4} borderRadius="xl" bg="surface.subtle">
            <Flex w={9} h={9} borderRadius="lg" bg="surface" color="accent" align="center" justify="center" flexShrink={0} borderWidth="1px" borderColor="line">
              <Icon as={step.icon} boxSize={4} />
            </Flex>
            <Box>
              <Text fontSize="sm" fontWeight={650}>
                {i + 1}. {step.title}
              </Text>
              <Text fontSize="sm" color="muted" mt={0.5}>
                {step.body}
              </Text>
            </Box>
          </Flex>
        ))}
      </SimpleGrid>

      <Flex gap={2} mt={4} direction={{ base: "column", sm: "row" }}>
        <Button as={NextLink} href="/explore">
          Explore deals
        </Button>
        <Button variant="ghost" onClick={() => setDismissed(true)}>
          Got it
        </Button>
      </Flex>
    </Box>
  );
};

export default HowItWorks;
