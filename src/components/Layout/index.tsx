"use client";

import { Box, Heading, Skeleton, Stack, Text } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/hooks/useHydrated";
import { useSection } from "@/hooks/useSection";
import { LayoutProps } from "@/types/layoutProps";
import { BottomNav, Sidebar, TopBar } from "../Sidebar";
import Tour from "../Guide/Tour";

/**
 * The app shell, shared by every page: sidebar on desktop, floating pill nav on
 * phones and tablets. Pages wait for the browser store so numbers never flash from ₦0.
 */
const Layout = ({ children }: LayoutProps) => {
  const section = useSection();
  const hydrated = useHydrated();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <Box minH="100vh" bg="canvas">
      <Sidebar />
      <Box ml={{ base: 0, lg: "248px" }}>
        <TopBar />
        <Box as="main" px={{ base: 4, md: 8 }} pt={{ base: 5, lg: 0 }} pb={{ base: 32, lg: 12 }} maxW="1280px">
          {/* On phones the top bar only has room for the logo, so the title sits here. */}
          <Box display={{ base: "block", lg: "none" }} mb={5}>
            <Heading as="h1" fontSize="2xl" fontWeight={700} letterSpacing="-0.025em">
              {section.title}
            </Heading>
            <Text color="muted" fontSize="sm" mt={1}>
              {section.description}
            </Text>
          </Box>

          {hydrated ? (
            <motion.div
              key={pathname}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          ) : (
            <Stack spacing={5} aria-busy="true" aria-label="Loading">
              <Skeleton h="220px" borderRadius="2xl" startColor="surface.subtle" endColor="line" />
              <Skeleton h="120px" borderRadius="2xl" startColor="surface.subtle" endColor="line" />
              <Skeleton h="320px" borderRadius="2xl" startColor="surface.subtle" endColor="line" />
            </Stack>
          )}
        </Box>
      </Box>
      <BottomNav />
      <Tour />
    </Box>
  );
};

export default Layout;
