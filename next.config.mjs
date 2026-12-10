/** Pages that moved when the app switched to a real checkout. */
const moved = [
  { source: "/history", destination: "/bookings" },
  { source: "/cash-out", destination: "/wallet" },
  { source: "/add-booking", destination: "/explore" },
];

/** Even older links used /?tab=…. */
const oldTabs = {
  "cashback-history": "/bookings",
  "cashout-options": "/wallet",
  "manage-bookings": "/explore",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      ...moved.map((r) => ({ ...r, permanent: true })),
      ...Object.entries(oldTabs).map(([tab, destination]) => ({
        source: "/",
        has: [{ type: "query", key: "tab", value: tab }],
        destination,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
