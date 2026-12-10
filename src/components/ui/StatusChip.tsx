import { Box, HStack, Text } from "@chakra-ui/react";

const TONES = {
  green: { bg: "rgba(31,138,102,0.12)", dot: "#1F8A66" },
  amber: { bg: "rgba(200,162,58,0.16)", dot: "#B8902A" },
  blue: { bg: "rgba(91,124,250,0.14)", dot: "#5B7CFA" },
  red: { bg: "rgba(208,72,72,0.12)", dot: "#D04848" },
  grey: { bg: "rgba(138,139,131,0.16)", dot: "#8A8B83" },
};

export type Tone = keyof typeof TONES;

/** A small coloured status label: "Pending", "Available", "Upcoming"… */
export const StatusChip = ({ tone, children }: { tone: Tone; children: React.ReactNode }) => (
  <HStack spacing={1.5} px={2} py={0.5} borderRadius="full" bg={TONES[tone].bg} display="inline-flex" flexShrink={0}>
    <Box w={1.5} h={1.5} borderRadius="full" bg={TONES[tone].dot} />
    <Text fontSize="xs" fontWeight={600} whiteSpace="nowrap">
      {children}
    </Text>
  </HStack>
);
