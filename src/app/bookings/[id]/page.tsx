import type { Metadata } from "next";
import { Suspense } from "react";
import BookingDetail from "@/components/Bookings/BookingDetail";

export const metadata: Metadata = { title: "Booking" };

export default function BookingPage({ params }: { params: { id: string } }) {
  return (
    <Suspense>
      <BookingDetail id={params.id} />
    </Suspense>
  );
}
