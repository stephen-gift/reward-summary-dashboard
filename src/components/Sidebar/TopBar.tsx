"use client";

import {
  Avatar,
  Box,
  Flex,
  Heading,
  HStack,
  IconButton,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Text,
  Tooltip,
  useColorMode,
} from "@chakra-ui/react";
import { FiFastForward, FiHelpCircle, FiMoon, FiRotateCcw, FiSun } from "react-icons/fi";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { useSection } from "@/hooks/useSection";
import { useHydrated } from "@/hooks/useHydrated";
import { formatMoney } from "@/utils/formatAmount";
import { useAppStore } from "../../../store";
import { useWallet } from "@/hooks/useWallet";
import { useDemoActions } from "./DemoControls";
import { Logo } from "../Logo";

/** Page title, available balance, theme switch and account menu. */
const TopBar = () => {
  const active = useSection();
  const { colorMode, toggleColorMode } = useColorMode();
  const { available } = useWallet();
  const setGuideDismissed = useAppStore((s) => s.setGuideDismissed);
  const demo = useDemoActions();
  const router = useRouter();
  const hydrated = useHydrated();

  return (
    <Box
      as="header"
      pos="sticky"
      top={0}
      zIndex="sticky"
      bg="canvas"
      borderBottomWidth={{ base: "1px", lg: 0 }}
      borderColor="line"
      backdropFilter="saturate(1.4) blur(8px)"
    >
      <Flex align="center" justify="space-between" gap={4} px={{ base: 4, md: 8 }} py={{ base: 3, lg: 6 }}>
        <Box display={{ base: "block", lg: "none" }}>
          <Logo size="sm" />
        </Box>
        <Box display={{ base: "none", lg: "block" }} minW={0}>
          <Heading as="h1" fontSize="2xl" fontWeight={700} letterSpacing="-0.025em">
            {active.title}
          </Heading>
          <Text color="muted" fontSize="sm" mt={1}>
            {active.description}
          </Text>
        </Box>

        <HStack spacing={{ base: 1.5, md: 3 }}>
          <Tooltip label="Open wallet" openDelay={300}>
            <Box
              as={NextLink}
              href="/wallet"
              display={{ base: "none", sm: "flex" }}
              alignItems="center"
              gap={2}
              px={3.5}
              h={10}
              borderRadius="full"
              bg="surface"
              borderWidth="1px"
              borderColor="line"
              _hover={{ borderColor: "muted" }}
              _focusVisible={{ boxShadow: "0 0 0 3px var(--chakra-colors-brand-300)", outline: "none" }}
            >
              <Box w={2} h={2} borderRadius="full" bg="lime.400" boxShadow="0 0 0 3px rgba(200,241,105,0.25)" />
              <Text fontSize="sm" color="muted">
                Available
              </Text>
              <Text fontSize="sm" fontWeight={700}>
                {hydrated ? formatMoney(available) : "—"}
              </Text>
            </Box>
          </Tooltip>

          <IconButton
            aria-label={colorMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            icon={colorMode === "dark" ? <FiSun /> : <FiMoon />}
            onClick={toggleColorMode}
            variant="ghost"
            borderRadius="full"
          />

          <Menu placement="bottom-end">
            <MenuButton aria-label="Account" borderRadius="full" _focusVisible={{ boxShadow: "0 0 0 3px var(--chakra-colors-brand-300)" }}>
              <Avatar size="sm" name="Justina Clark" bg="brand.600" color="white" />
            </MenuButton>
            <MenuList minW="220px">
              <Box px={3} py={2}>
                <Text fontSize="sm" fontWeight={600}>
                  Justina Clark
                </Text>
                <Text fontSize="xs" color="muted">
                  Demo account
                </Text>
              </Box>
              <MenuDivider borderColor="line" />
              <MenuItem
                icon={<FiHelpCircle />}
                onClick={() => {
                  setGuideDismissed(false);
                  router.push("/");
                }}
              >
                How it works
              </MenuItem>
              <MenuDivider borderColor="line" />
              <MenuItem icon={<FiFastForward />} onClick={demo.skipAhead}>
                Demo: skip ahead 7 days
              </MenuItem>
              <MenuItem icon={<FiRotateCcw />} onClick={demo.reset}>
                Demo: reset
              </MenuItem>
            </MenuList>
          </Menu>
        </HStack>
      </Flex>
    </Box>
  );
};

export default TopBar;
