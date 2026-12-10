"use client";

import { Box, Button, Flex, Input, InputGroup, InputLeftElement, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import { FiChevronRight, FiDownload, FiSearch } from "react-icons/fi";
import { useNow } from "@/hooks/useNow";
import { formatDate, formatMoney } from "@/utils/formatAmount";
import { cashbackReleaseDate, cashbackState, orderState, type OrderState } from "@/utils/rewards";
import { type Order, useAppStore } from "../../../store";
import { Segmented } from "../Overview/Segmented";
import { Panel } from "../Panel";
import { OfferArt } from "../ui/OfferArt";
import { StatusChip } from "../ui/StatusChip";
import { CASHBACK_LABEL, ORDER_LABEL } from "./labels";

type Filter = "all" | OrderState;
const PAGE = 10;

const exportCsv = (rows: Order[], today: string) => {
  const quote = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    "Reference,Booked,Booking,Merchant,Service date,Paid,Cashback,Cashback status",
    ...rows.map((o) =>
      [o.ref, o.createdAt.slice(0, 10), quote(o.title), quote(o.merchant), o.serviceDate, o.charged.toFixed(2), o.cashback.toFixed(2), cashbackState(o, today)].join(",")
    ),
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  Object.assign(document.createElement("a"), { href: url, download: `bookings-${today}.csv` }).click();
  URL.revokeObjectURL(url);
};

/** Every paid booking with its status and cashback. */
const BookingsList = () => {
  const orders = useAppStore((s) => s.orders);
  const { today } = useNow();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...orders]
      .filter((o) => filter === "all" || orderState(o, today) === filter)
      .filter((o) => !q || `${o.title} ${o.merchant} ${o.ref}`.toLowerCase().includes(q))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [orders, filter, query, today]);

  return (
    <Panel
      title={`${rows.length} booking${rows.length === 1 ? "" : "s"}`}
      description="Tap a booking for its receipt and cashback timeline."
      action={
        <Button size="sm" variant="soft" leftIcon={<FiDownload />} onClick={() => exportCsv(rows, today)} isDisabled={rows.length === 0}>
          Export CSV
        </Button>
      }
    >
      <Flex gap={2} mb={4} direction={{ base: "column", md: "row" }}>
        <InputGroup size="sm" flex={1}>
          <InputLeftElement pointerEvents="none" color="muted">
            <FiSearch />
          </InputLeftElement>
          <Input
            type="search"
            placeholder="Search by name, merchant or reference"
            aria-label="Search bookings"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(PAGE);
            }}
            borderRadius="lg"
          />
        </InputGroup>
        <Box w={{ base: "full", md: "380px" }}>
          <Segmented<Filter>
            label="Filter bookings"
            value={filter}
            onChange={(f) => {
              setFilter(f);
              setVisible(PAGE);
            }}
            options={[
              { value: "all", label: "All" },
              { value: "upcoming", label: "Upcoming" },
              { value: "completed", label: "Done" },
              { value: "cancelled", label: "Cancelled" },
            ]}
          />
        </Box>
      </Flex>

      {rows.length === 0 ? (
        <Box py={14} textAlign="center">
          <Text fontWeight={600}>{orders.length === 0 ? "No bookings yet" : "No bookings here"}</Text>
          <Text fontSize="sm" color="muted" mt={1} mb={4}>
            {orders.length === 0 ? "Book a deal to start earning cashback." : "Try another filter or search."}
          </Text>
          {orders.length === 0 && (
            <Button as={NextLink} href="/explore" size="sm">
              Explore deals
            </Button>
          )}
        </Box>
      ) : (
        <Box data-tour="bookings" mx={{ base: -2, md: -3 }}>
          {rows.slice(0, visible).map((o) => {
            const state = orderState(o, today);
            const cb = cashbackState(o, today);
            return (
              <Flex
                key={o.id}
                as={NextLink}
                href={`/bookings/${o.id}`}
                align="center"
                gap={3}
                px={{ base: 2, md: 3 }}
                py={3}
                borderRadius="xl"
                _hover={{ bg: "surface.hover" }}
                _focusVisible={{ boxShadow: "0 0 0 2px var(--chakra-colors-brand-300)", outline: "none" }}
              >
                <OfferArt category={o.category} offerId={o.offerId} size="sm" />
                <Box flex={1} minW={0}>
                  <Flex align="center" gap={2}>
                    <Text fontWeight={600} fontSize="sm" noOfLines={1}>
                      {o.title}
                    </Text>
                    <Box display={{ base: "none", sm: "block" }}>
                      <StatusChip tone={ORDER_LABEL[state].tone}>{ORDER_LABEL[state].label}</StatusChip>
                    </Box>
                  </Flex>
                  <Text fontSize="xs" color="muted" noOfLines={1} mt={0.5}>
                    {o.dateLabel} {formatDate(o.serviceDate)} · {o.ref}
                  </Text>
                </Box>
                <Box textAlign="right" flexShrink={0}>
                  <Text fontWeight={650} fontSize="sm" color={cb === "reversed" ? "muted" : "positive"} textDecoration={cb === "reversed" ? "line-through" : undefined}>
                    +{formatMoney(o.cashback)}
                  </Text>
                  <Text fontSize="xs" color="muted">
                    {cb === "pending" ? `Pending · ${formatDate(cashbackReleaseDate(o))}` : CASHBACK_LABEL[cb].label}
                  </Text>
                </Box>
                <Box color="muted" display={{ base: "none", md: "block" }}>
                  <FiChevronRight />
                </Box>
              </Flex>
            );
          })}
        </Box>
      )}

      {visible < rows.length && (
        <Flex justify="center" mt={3}>
          <Button size="sm" variant="soft" onClick={() => setVisible((v) => v + PAGE)}>
            Show more
          </Button>
        </Flex>
      )}
    </Panel>
  );
};

export default BookingsList;
