"use client";

import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { InfoTip } from "@/components/Guide/InfoTip";
import { CURRENCY_SYMBOL, formatMoney } from "@/utils/formatAmount";
import { useAppStore } from "../../../store";
import { useWallet } from "@/hooks/useWallet";

/** A savings target for the available balance, editable in place. */
const GoalCard = () => {
  const goal = useAppStore((s) => s.goal);
  const setGoal = useAppStore((s) => s.setGoal);
  const { available } = useWallet();
  const popover = useDisclosure();
  const [draft, setDraft] = useState("");

  const pct = goal > 0 ? Math.min(100, (available / goal) * 100) : 0;
  const reached = available >= goal && goal > 0;
  const draftValue = Number(draft);
  const draftValid = draft !== "" && draftValue >= 1;

  const save = () => {
    if (!draftValid) return;
    setGoal(Math.round(draftValue * 100) / 100);
    popover.onClose();
  };

  return (
    <Box bg="surface" borderWidth="1px" borderColor="line" borderRadius="2xl" boxShadow="card" p={{ base: 4, md: 5 }} minW={0}>
      <Flex justify="space-between" align="center">
        <Text fontSize="sm" color="muted">
          Goal{" "}
          <InfoTip label="the cashback goal">
            An amount to save up before you cash out. Your available balance fills the bar. Tap the pencil to change it.
          </InfoTip>
        </Text>
        <Popover
          isOpen={popover.isOpen}
          onOpen={() => {
            setDraft(String(goal));
            popover.onOpen();
          }}
          onClose={popover.onClose}
          placement="bottom-end"
        >
          <PopoverTrigger>
            <IconButton aria-label="Edit cashback goal" icon={<FiEdit2 />} size="sm" variant="ghost" />
          </PopoverTrigger>
          <PopoverContent w="240px">
            <PopoverArrow />
            <PopoverBody p={4}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
              >
                <FormControl>
                  <FormLabel htmlFor="goal-input">Save up to</FormLabel>
                  <InputGroup size="sm">
                    <InputLeftElement pointerEvents="none" color="muted">
                      {CURRENCY_SYMBOL}
                    </InputLeftElement>
                    <Input
                      id="goal-input"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      autoFocus
                    />
                  </InputGroup>
                </FormControl>
                <Button type="submit" size="sm" w="full" mt={3} isDisabled={!draftValid}>
                  Save goal
                </Button>
              </form>
            </PopoverBody>
          </PopoverContent>
        </Popover>
      </Flex>
      <Text fontSize={{ base: "lg", md: "2xl" }} fontWeight={700} letterSpacing="-0.02em" mt={2} noOfLines={1}>
        {formatMoney(goal)}
      </Text>
      <Progress
        value={pct}
        size="sm"
        mt={2.5}
        borderRadius="full"
        bg="surface.subtle"
        sx={{ "& > div": { bg: reached ? "lime.500" : "accent" } }}
        aria-label="Progress towards your cashback goal"
      />
      <Text fontSize="xs" mt={1.5} color={reached ? "positive" : "muted"} fontWeight={reached ? 600 : 400}>
        {reached ? "Reached. Time to cash out." : `${pct.toFixed(0)}% · ${formatMoney(goal - available)} to go`}
      </Text>
    </Box>
  );
};

export default GoalCard;
