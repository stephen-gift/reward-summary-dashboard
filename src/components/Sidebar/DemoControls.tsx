"use client";

import { Box, Button, Stack, Text, useToast } from "@chakra-ui/react";
import { FiFastForward, FiRotateCcw } from "react-icons/fi";
import { useNow } from "@/hooks/useNow";
import { formatDate } from "@/utils/formatAmount";
import { useAppStore } from "../../../store";

/** Demo-only: move the clock forward so pending cashback clears, or start over. */
export const useDemoActions = () => {
  const advanceClock = useAppStore((s) => s.advanceClock);
  const reset = useAppStore((s) => s.reset);
  const toast = useToast();
  return {
    skipAhead: () => {
      advanceClock(7);
      toast({ title: "Skipped ahead 7 days", description: "Cashback whose date has passed is now available.", status: "info", duration: 3000, position: "bottom-right" });
    },
    reset: () => {
      reset();
      toast({ title: "Demo data reset", status: "success", duration: 2500, position: "bottom-right" });
    },
  };
};

const DemoControls = () => {
  const { today, offsetDays } = useNow();
  const { skipAhead, reset } = useDemoActions();

  return (
    <Box data-tour="demo" p={4} borderRadius="xl" bg="surface.subtle">
      <Text fontSize="sm" fontWeight={600}>
        Demo controls
      </Text>
      <Text fontSize="xs" color="muted" mt={1} mb={3}>
        Today is {formatDate(today)}
        {offsetDays > 0 ? ` (+${offsetDays} days)` : ""}. Skip ahead to watch pending cashback clear.
      </Text>
      <Stack spacing={2}>
        <Button size="sm" variant="soft" bg="surface" borderWidth="1px" borderColor="line" leftIcon={<FiFastForward />} onClick={skipAhead}>
          Skip ahead 7 days
        </Button>
        <Button size="sm" variant="ghost" leftIcon={<FiRotateCcw />} onClick={reset}>
          Reset demo
        </Button>
      </Stack>
    </Box>
  );
};

export default DemoControls;
