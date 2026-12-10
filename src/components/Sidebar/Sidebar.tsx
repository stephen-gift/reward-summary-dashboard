"use client";

import { Box, Button, Flex, Icon, Text, VStack } from "@chakra-ui/react";
import NextLink from "next/link";
import { SECTIONS } from "@/constants/nav";
import { useSection } from "@/hooks/useSection";
import DemoControls from "./DemoControls";
import { Logo } from "../Logo";

/** Desktop navigation: the four sections, and a reset for the demo data. */
const Sidebar = () => {
  const active = useSection();

  return (
    <Flex
      as="aside"
      display={{ base: "none", lg: "flex" }}
      direction="column"
      pos="fixed"
      insetY={0}
      left={0}
      w="248px"
      px={4}
      py={6}
      bg="surface"
      borderRightWidth="1px"
      borderColor="line"
      zIndex="docked"
    >
      <Box px={3} mb={10}>
        <Logo />
      </Box>

      <Text px={3} mb={2} fontSize="xs" fontWeight={600} color="muted" letterSpacing="0.06em" textTransform="uppercase">
        Rewards
      </Text>
      <VStack as="nav" aria-label="Dashboard" spacing={1} align="stretch">
        {SECTIONS.map((tab) => {
          const isActive = tab.href === active.navHref;
          return (
            <Button
              key={tab.href}
              as={NextLink}
              href={tab.href}
              data-tour={`nav${tab.href}`}
              aria-current={isActive ? "page" : undefined}
              variant="ghost"
              justifyContent="flex-start"
              h="44px"
              px={3}
              gap={3}
              fontWeight={isActive ? 650 : 500}
              color={isActive ? "ink" : "muted"}
              bg={isActive ? "surface.subtle" : "transparent"}
              _hover={{ bg: "surface.hover", color: "ink" }}
              position="relative"
              _before={
                isActive
                  ? { content: '""', pos: "absolute", left: "-16px", top: 2.5, bottom: 2.5, w: "3px", borderRightRadius: "full", bg: "accent" }
                  : undefined
              }
            >
              <Icon as={tab.icon} boxSize="18px" color={isActive ? "accent" : "inherit"} />
              {tab.label}
            </Button>
          );
        })}
      </VStack>

      <Box mt="auto">
        <DemoControls />
      </Box>
    </Flex>
  );
};

export default Sidebar;
