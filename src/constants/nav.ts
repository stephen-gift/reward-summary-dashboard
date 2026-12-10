import type { IconType } from "react-icons";
import { FiCalendar, FiCompass, FiCreditCard, FiGrid } from "react-icons/fi";

export interface Section {
  href: string;
  label: string;
  short: string;
  title: string;
  description: string;
  icon: IconType;
}

/** The main pages, in nav order. */
export const SECTIONS: Section[] = [
  { href: "/", label: "Overview", short: "Home", title: "Your rewards", description: "Your cashback, what's on the way, and where it came from.", icon: FiGrid },
  { href: "/explore", label: "Explore deals", short: "Explore", title: "Explore deals", description: "Book through Balanceé and earn cashback on every booking.", icon: FiCompass },
  { href: "/bookings", label: "Bookings", short: "Bookings", title: "Bookings", description: "Everything you've booked, and when its cashback clears.", icon: FiCalendar },
  { href: "/wallet", label: "Wallet", short: "Wallet", title: "Wallet", description: "Cash out your cashback to your bank account.", icon: FiCreditCard },
];

/** Pages below the main sections, with their own heading. */
const SUB_PAGES: { prefix: string; nav: string; title: string; description: string }[] = [
  { prefix: "/checkout", nav: "/explore", title: "Checkout", description: "Review, pay, and your cashback starts as pending." },
  { prefix: "/explore/", nav: "/explore", title: "Deal", description: "Pick a date and see exactly what you'll earn." },
  { prefix: "/bookings/", nav: "/bookings", title: "Booking", description: "Receipt and cashback timeline." },
];

/** The nav item to highlight, and the heading to show, for a path. */
export function pageInfo(pathname: string) {
  const sub = SUB_PAGES.find((p) => pathname.startsWith(p.prefix));
  if (sub) {
    const nav = SECTIONS.find((s) => s.href === sub.nav)!;
    return { navHref: nav.href, title: sub.title, description: sub.description };
  }
  const section = SECTIONS.find((s) => (s.href === "/" ? pathname === "/" : pathname.startsWith(s.href))) ?? SECTIONS[0];
  return { navHref: section.href, title: section.title, description: section.description };
}
