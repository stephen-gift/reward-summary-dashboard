"use client";

import { Box, Flex } from "@chakra-ui/react";

type Option<T extends string> = { value: T; label: string };

/** A small two- or three-way switch, used for chart views and cashout methods. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <Flex role="radiogroup" aria-label={label} bg="surface.subtle" borderRadius="lg" p={1} gap={1}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Box
            key={o.value}
            as="button"
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            flex={1}
            px={3}
            py={1.5}
            fontSize="sm"
            fontWeight={selected ? 650 : 500}
            borderRadius="md"
            color={selected ? "ink" : "muted"}
            bg={selected ? "surface" : "transparent"}
            boxShadow={selected ? "sm" : "none"}
            transition="all 0.15s"
            whiteSpace="nowrap"
            _hover={{ color: "ink" }}
            _focusVisible={{ boxShadow: "0 0 0 2px var(--chakra-colors-brand-300)", outline: "none" }}
          >
            {o.label}
          </Box>
        );
      })}
    </Flex>
  );
}
