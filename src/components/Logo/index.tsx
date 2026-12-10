import { Box, HStack, Text } from "@chakra-ui/react";

/** Wordmark: a lime coin and the name. */
export const Logo = ({ size = "md" }: { size?: "sm" | "md" }) => {
  const coin = size === "sm" ? 7 : 8;
  return (
    <HStack spacing={2.5} aria-label="Balanceé">
      <Box
        w={coin}
        h={coin}
        borderRadius="full"
        bg="hero.bg"
        display="grid"
        placeItems="center"
        flexShrink={0}
        _dark={{ bg: "lime.400" }}
      >
        <Box w="42%" h="42%" borderRadius="full" bg="lime.400" _dark={{ bg: "hero.bg" }} />
      </Box>
      <Text fontSize={size === "sm" ? "lg" : "xl"} fontWeight={700} letterSpacing="-0.02em" color="ink">
        Balanceé
      </Text>
    </HStack>
  );
};
