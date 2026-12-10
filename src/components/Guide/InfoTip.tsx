"use client";

import { Box, IconButton, Popover, PopoverArrow, PopoverBody, PopoverContent, PopoverTrigger, Portal } from "@chakra-ui/react";
import { FiInfo } from "react-icons/fi";

/** A small ⓘ that explains a figure. Opens on hover, focus or tap. */
export const InfoTip = ({ label, children, dark }: { label: string; children: React.ReactNode; dark?: boolean }) => (
  <Popover trigger="hover" placement="top" openDelay={100} isLazy>
    <PopoverTrigger>
      <IconButton
        aria-label={`What is ${label}?`}
        icon={<FiInfo />}
        size="xs"
        variant="ghost"
        minW={5}
        h={5}
        borderRadius="full"
        color={dark ? "hero.muted" : "muted"}
        _hover={{ color: dark ? "white" : "ink", bg: dark ? "whiteAlpha.100" : "surface.hover" }}
        verticalAlign="middle"
      />
    </PopoverTrigger>
    <Portal>
      <PopoverContent w="auto" maxW="260px" fontSize="sm">
        <PopoverArrow />
        <PopoverBody>
          <Box color="ink">{children}</Box>
        </PopoverBody>
      </PopoverContent>
    </Portal>
  </Popover>
);
