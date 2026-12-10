"use client";

import { Box, Flex, Grid, Icon, Text, useColorModeValue } from "@chakra-ui/react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Panel } from "../Panel";
import { categoryBreakdown } from "@/utils/rewards";
import { formatMoney } from "@/utils/formatAmount";
import type { Order } from "../../../store";
import NextLink from "next/link";
import { FiChevronRight } from "react-icons/fi";

/** Where the cashback came from: a donut with a legend that lists every category. */
const CategoryChart = ({ orders }: { orders: Order[] }) => {
  const data = categoryBreakdown(orders);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const gap = useColorModeValue("#FFFFFF", "#121815");

  return (
    <Panel title="By category" description="Share of your cashback. Pick one to find more deals.">
      {data.length === 0 ? (
        <Text color="muted" fontSize="sm" py={16} textAlign="center">
          No bookings in this period.
        </Text>
      ) : (
        <Grid templateColumns={{ base: "1fr", sm: "160px 1fr", lg: "1fr" }} gap={6} alignItems="center">
          <Box pos="relative" h="160px" w="160px" mx="auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={78}
                  paddingAngle={2}
                  stroke={gap}
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {data.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <Flex pos="absolute" inset={0} direction="column" align="center" justify="center" pointerEvents="none">
              <Text fontSize="xs" color="muted">
                Total
              </Text>
              <Text fontWeight={700} fontSize="md">
                {formatMoney(total)}
              </Text>
            </Flex>
          </Box>

          <Box as="ul" listStyleType="none">
            {data.map((d) => (
              <Flex as="li" key={d.name}>
                <Flex
                  as={NextLink}
                  href={`/explore?category=${encodeURIComponent(d.name)}`}
                  aria-label={`Explore ${d.name} deals`}
                  flex={1}
                  align="center"
                  gap={3}
                  py={1.5}
                  px={2}
                  mx={-2}
                  borderRadius="md"
                  textAlign="left"
                  _hover={{ bg: "surface.hover" }}
                  _focusVisible={{ boxShadow: "0 0 0 2px var(--chakra-colors-brand-300)", outline: "none" }}
                >
                <Box w={2.5} h={2.5} borderRadius="sm" bg={d.color} flexShrink={0} />
                <Text fontSize="sm" flex={1}>
                  {d.name}
                </Text>
                <Text fontSize="sm" color="muted">
                  {((d.value / total) * 100).toFixed(0)}%
                </Text>
                <Text fontSize="sm" fontWeight={600} minW="64px" textAlign="right">
                  {formatMoney(d.value)}
                </Text>
                <Icon as={FiChevronRight} color="muted" boxSize={4} />
                </Flex>
              </Flex>
            ))}
          </Box>
        </Grid>
      )}
    </Panel>
  );
};

export default CategoryChart;
