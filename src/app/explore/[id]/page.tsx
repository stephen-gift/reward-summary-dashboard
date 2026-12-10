import type { Metadata } from "next";
import OfferDetail from "@/components/Explore/OfferDetail";
import { OFFERS, offerById } from "@/data/offers";

export const generateStaticParams = () => OFFERS.map((o) => ({ id: o.id }));

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  return { title: offerById(params.id)?.title ?? "Deal" };
}

export default function OfferPage({ params }: { params: { id: string } }) {
  return <OfferDetail id={params.id} />;
}
