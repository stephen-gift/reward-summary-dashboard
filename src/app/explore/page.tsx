import type { Metadata } from "next";
import { Suspense } from "react";
import ExploreList from "@/components/Explore/ExploreList";

export const metadata: Metadata = { title: "Explore deals" };

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreList />
    </Suspense>
  );
}
