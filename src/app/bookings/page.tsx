import type { Metadata } from "next";
import BookingsList from "@/components/Bookings/BookingsList";

export const metadata: Metadata = { title: "Bookings" };

export default function BookingsPage() {
  return <BookingsList />;
}
