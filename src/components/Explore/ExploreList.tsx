"use client";

import { Box, Button, Flex, Input, InputGroup, InputLeftElement, SimpleGrid, Text } from "@chakra-ui/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FiSearch } from "react-icons/fi";
import { OFFERS } from "@/data/offers";
import { CATEGORIES } from "@/utils/rewards";
import { OfferCard } from "./OfferCard";

/** The catalogue: filter by category (kept in ?category=) and search. */
const ExploreList = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("category") ?? "All";
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const offers = OFFERS.filter((o) => category === "All" || o.category === category).filter(
    (o) => !q || `${o.title} ${o.merchant} ${o.location}`.toLowerCase().includes(q)
  );

  const pick = (c: string) => router.replace(c === "All" ? pathname : `${pathname}?category=${c}`, { scroll: false });

  return (
    <Box>
      <InputGroup mb={4}>
        <InputLeftElement pointerEvents="none" color="muted">
          <FiSearch />
        </InputLeftElement>
        <Input
          type="search"
          placeholder="Search hotels, flights, events…"
          aria-label="Search deals"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          bg="surface"
        />
      </InputGroup>

      <Flex gap={2} mb={5} overflowX="auto" pb={1} mx={{ base: -4, md: 0 }} px={{ base: 4, md: 0 }} role="group" aria-label="Categories">
        {["All", ...CATEGORIES].map((c) => {
          const selected = c === category;
          return (
            <Button
              key={c}
              size="sm"
              borderRadius="full"
              flexShrink={0}
              aria-pressed={selected}
              variant={selected ? "solid" : "soft"}
              onClick={() => pick(c)}
            >
              {c}
            </Button>
          );
        })}
      </Flex>

      {offers.length === 0 ? (
        <Box py={16} textAlign="center">
          <Text fontWeight={600}>Nothing matches “{query}”</Text>
          <Text fontSize="sm" color="muted" mt={1}>
            Try another word or category.
          </Text>
        </Box>
      ) : (
        <SimpleGrid data-tour="deals" columns={{ base: 1, sm: 2, xl: 3 }} spacing={{ base: 3, md: 4 }}>
          {offers.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
};

export default ExploreList;
