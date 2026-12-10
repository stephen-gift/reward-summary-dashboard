"use client";

import { Box, Flex, Icon, Stack, Text } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import { type ReactNode, useEffect, useRef } from "react";
import { FiCheck } from "react-icons/fi";

/** Confirms a finished task and offers what to do next. */
export const SuccessCard = ({
  title,
  amount,
  children,
  actions,
}: {
  title: string;
  amount: string;
  children?: ReactNode;
  actions: ReactNode;
}) => {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  // On phones the card sits below the form, so bring it into view when it appears.
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  }, [reduceMotion]);

  return (
    <motion.div
      ref={ref}
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <Box role="status" aria-live="polite" bg="hero.bg" color="white" borderRadius="2xl" p={{ base: 5, md: 6 }}>
        <Flex w={10} h={10} borderRadius="full" bg="lime.400" color="hero.bg" align="center" justify="center" mb={4}>
          <Icon as={FiCheck} boxSize={5} strokeWidth={3} />
        </Flex>
        <Text fontSize="sm" color="hero.muted">
          {title}
        </Text>
        <Text fontSize="3xl" fontWeight={700} letterSpacing="-0.03em" color="lime.400" mt={1}>
          {amount}
        </Text>
        {children && (
          <Text fontSize="sm" color="hero.muted" mt={1}>
            {children}
          </Text>
        )}
        <Stack direction={{ base: "column", sm: "row" }} spacing={2} mt={5}>
          {actions}
        </Stack>
      </Box>
    </motion.div>
  );
};
