"use client";

import { Box, Text, useColorModeValue, useToken } from "@chakra-ui/react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel } from "../Panel";
import { monthlySeries } from "@/utils/rewards";
import { formatMoney, formatMoneyCompact } from "@/utils/formatAmount";
import type { Order } from "../../../store";
import { Segmented } from "./Segmented";

type View = "cashback" | "spend";

/** Cashback (or spend) per month, oldest to newest. */
const EarningsChart = ({ orders }: { orders: Order[] }) => {
  const [view, setView] = useState<View>("cashback");
  const data = monthlySeries(orders);

  const [brandLight, brandDark] = useToken("colors", ["brand.500", "brand.300"]);
  const stroke = useColorModeValue(brandLight, brandDark);
  const grid = useColorModeValue("#E9E7E0", "#222A25");
  const axis = useColorModeValue("#62635B", "#9AA39D");
  const tooltipBg = useColorModeValue("#FFFFFF", "#121815");
  const tooltipBorder = useColorModeValue("#E4E2DA", "#232C27");

  return (
    <Panel
      title={view === "cashback" ? "Cashback by month" : "Spend by month"}
      description={view === "cashback" ? "Cashback earned on bookings made each month." : "What you booked each month."}
      action={
        <Box minW="200px">
          <Segmented
            label="Chart view"
            value={view}
            onChange={setView}
            options={[
              { value: "cashback", label: "Cashback" },
              { value: "spend", label: "Spend" },
            ]}
          />
        </Box>
      }
    >
      {data.length === 0 ? (
        <Text color="muted" fontSize="sm" py={16} textAlign="center">
          No bookings in this period.
        </Text>
      ) : (
        <Box h={{ base: "220px", md: "280px" }} ml={-2}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="earningsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={stroke} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={grid} vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} dy={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                tick={{ fill: axis, fontSize: 12 }}
                tickFormatter={(v: number) => formatMoneyCompact(v)}
              />
              <Tooltip
                cursor={{ stroke: grid, strokeWidth: 1 }}
                formatter={(v: number) => [formatMoney(v), view === "cashback" ? "Cashback" : "Spend"]}
                contentStyle={{
                  background: tooltipBg,
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: 12,
                  fontSize: 13,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                }}
                labelStyle={{ color: axis, marginBottom: 4 }}
              />
              <Area
                type="monotone"
                dataKey={view}
                stroke={stroke}
                strokeWidth={2.5}
                fill="url(#earningsFill)"
                activeDot={{ r: 5, strokeWidth: 2, stroke: tooltipBg }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Panel>
  );
};

export default EarningsChart;
