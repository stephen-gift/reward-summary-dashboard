"use client";

import { Box, Flex, Icon, Text, chakra, shouldForwardProp } from "@chakra-ui/react";
import { isValidMotionProp, motion, useReducedMotion } from "framer-motion";
import NextLink from "next/link";
import { SECTIONS } from "@/constants/nav";
import { useSection } from "@/hooks/useSection";

const Highlight = chakra(motion.div, {
  shouldForwardProp: (prop) => isValidMotionProp(prop) || shouldForwardProp(prop),
});

/**
 * Phone and tablet navigation: a floating pill. The active section widens to show
 * its label, and the highlight slides between sections.
 */
const BottomNav = () => {
  const active = useSection();
  const reduceMotion = useReducedMotion();

  return (
    <Box
      as="nav"
      aria-label="Dashboard"
      display={{ base: "block", lg: "none" }}
      pos="fixed"
      insetX={0}
      bottom="calc(14px + env(safe-area-inset-bottom))"
      zIndex="sticky"
      px={4}
      pointerEvents="none"
    >
      <Flex
        maxW="420px"
        mx="auto"
        p={1.5}
        gap={1}
        borderRadius="full"
        bg="surface"
        borderWidth="1px"
        borderColor="line"
        boxShadow="0 10px 30px -8px rgba(15, 42, 33, 0.25), 0 2px 6px rgba(15, 42, 33, 0.08)"
        _dark={{ boxShadow: "0 10px 30px -6px rgba(0, 0, 0, 0.6)" }}
        pointerEvents="auto"
      >
        {SECTIONS.map((tab) => {
          const isActive = tab.href === active.navHref;
          return (
            <Flex
              key={tab.href}
              as={NextLink}
              href={tab.href}
              data-tour={`nav${tab.href}`}
              aria-current={isActive ? "page" : undefined}
              aria-label={tab.label}
              pos="relative"
              flex={isActive ? "1.9 1 0" : "1 1 0"}
              minW={0}
              h={12}
              align="center"
              justify="center"
              gap={2}
              borderRadius="full"
              color={isActive ? "white" : "muted"}
              _dark={{ color: isActive ? "hero.bg" : "muted" }}
              transition={reduceMotion ? "none" : "flex 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), color 0.2s"}
              _hover={{ color: isActive ? undefined : "ink" }}
              _focusVisible={{ boxShadow: "0 0 0 3px var(--chakra-colors-brand-300)", outline: "none" }}
            >
              {isActive && (
                <Highlight
                  layoutId="bottom-nav-pill"
                  // @ts-expect-error -- Chakra types `transition` as CSS; framer-motion reads it as its own config
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                  pos="absolute"
                  inset={0}
                  borderRadius="full"
                  bg="hero.bg"
                  _dark={{ bg: "lime.400" }}
                />
              )}
              <Icon as={tab.icon} boxSize="20px" pos="relative" flexShrink={0} />
              {isActive && (
                <Text as="span" pos="relative" fontSize="sm" fontWeight={650} whiteSpace="nowrap" overflow="hidden">
                  {tab.short}
                </Text>
              )}
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
};

export default BottomNav;
