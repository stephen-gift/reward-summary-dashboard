"use client";

import { Box, Flex, Icon, type FlexProps } from "@chakra-ui/react";
import Image from "next/image";
import type { IconType } from "react-icons";
import { FiAward, FiCoffee, FiGlobe, FiHeart, FiMusic, FiTruck } from "react-icons/fi";
import { offerById } from "@/data/offers";
import { categoryColor } from "@/utils/rewards";

export const CATEGORY_ICONS: Record<string, IconType> = {
  Travel: FiGlobe,
  Transport: FiTruck,
  Entertainment: FiMusic,
  Food: FiCoffee,
  Wellness: FiHeart,
  Sports: FiAward,
};

const HEIGHTS = { sm: "44px", md: "160px", lg: { base: "200px", md: "300px" } } as const;
const SIZES = { sm: "48px", md: "(min-width: 1280px) 30vw, (min-width: 480px) 45vw, 100vw", lg: "(min-width: 992px) 55vw, 100vw" };

/**
 * The picture for a deal: its photo when there is one, otherwise a block in the
 * category colour with an icon. The colour also shows while the photo loads.
 */
export const OfferArt = ({
  category,
  offerId,
  size = "md",
  priority,
  ...rest
}: { category: string; offerId?: string; size?: "sm" | "md" | "lg"; priority?: boolean } & FlexProps) => {
  const color = categoryColor(category);
  const photo = offerId ? offerById(offerId)?.photo : undefined;

  return (
    <Flex
      w={size === "sm" ? "44px" : "100%"}
      h={HEIGHTS[size]}
      flexShrink={0}
      borderRadius="xl"
      align="center"
      justify="center"
      pos="relative"
      overflow="hidden"
      color="white"
      bg={color}
      bgImage={`radial-gradient(circle at 80% 15%, rgba(255,255,255,0.35), rgba(255,255,255,0) 55%), linear-gradient(135deg, ${color}, ${color}CC)`}
      {...rest}
    >
      {photo ? (
        <Image
          src={photo.src}
          alt={size === "sm" ? "" : photo.alt}
          fill
          sizes={SIZES[size]}
          priority={priority}
          style={{ objectFit: "cover" }}
        />
      ) : (
        <>
          {size !== "sm" && <Box pos="absolute" right="-20px" bottom="-30px" w="120px" h="120px" borderRadius="full" bg="whiteAlpha.200" />}
          <Icon as={CATEGORY_ICONS[category] ?? FiGlobe} boxSize={size === "sm" ? 5 : size === "md" ? 8 : 12} pos="relative" />
        </>
      )}
    </Flex>
  );
};
