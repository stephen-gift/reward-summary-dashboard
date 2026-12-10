import { Box, Flex, Icon, type FlexProps } from "@chakra-ui/react";
import type { IconType } from "react-icons";
import { FiAward, FiCoffee, FiGlobe, FiHeart, FiMusic, FiTruck } from "react-icons/fi";
import { categoryColor } from "@/utils/rewards";

export const CATEGORY_ICONS: Record<string, IconType> = {
  Travel: FiGlobe,
  Transport: FiTruck,
  Entertainment: FiMusic,
  Food: FiCoffee,
  Wellness: FiHeart,
  Sports: FiAward,
};

/** A coloured block standing in for an offer photo. */
export const OfferArt = ({ category, size = "md", ...rest }: { category: string; size?: "sm" | "md" | "lg" } & FlexProps) => {
  const color = categoryColor(category);
  const dims = { sm: { box: 11, icon: 5 }, md: { box: "100%", icon: 8 }, lg: { box: "100%", icon: 12 } }[size];
  return (
    <Flex
      w={dims.box}
      h={size === "sm" ? 11 : size === "md" ? "120px" : { base: "160px", md: "220px" }}
      flexShrink={0}
      borderRadius={size === "sm" ? "xl" : "xl"}
      align="center"
      justify="center"
      pos="relative"
      overflow="hidden"
      color="white"
      bg={color}
      bgImage={`radial-gradient(circle at 80% 15%, rgba(255,255,255,0.35), rgba(255,255,255,0) 55%), linear-gradient(135deg, ${color}, ${color}CC)`}
      {...rest}
    >
      {size !== "sm" && (
        <Box pos="absolute" right="-20px" bottom="-30px" w="120px" h="120px" borderRadius="full" bg="whiteAlpha.200" />
      )}
      <Icon as={CATEGORY_ICONS[category] ?? FiGlobe} boxSize={dims.icon} pos="relative" />
    </Flex>
  );
};
