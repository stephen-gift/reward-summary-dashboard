/**
 * Demo catalogue. Merchants are made up; prices are in naira.
 * Each merchant pays a different cashback rate, as on real cashback platforms.
 */
/** A photo in public/images/offers. */
export interface OfferPhoto {
  src: string;
  alt: string;
}

export interface Offer {
  id: string;
  photo: OfferPhoto;
  title: string;
  merchant: string;
  category: "Travel" | "Transport" | "Entertainment" | "Food" | "Wellness" | "Sports";
  location: string;
  description: string;
  includes: string[];
  price: number;
  /** What one unit is: "night", "ticket", "guest"… */
  unit: string;
  maxQuantity: number;
  /** Cashback as a fraction, e.g. 0.05 = 5%. */
  cashbackRate: number;
  /** What the service date is called on this offer. */
  dateLabel: string;
  /** Earliest bookable date, in days from today. */
  leadDays: number;
}

export const OFFERS: Offer[] = [
  {
    id: "harbour-point-deluxe",
    photo: { src: "/images/offers/harbour-point-deluxe.jpg", alt: "Hotel bedroom with a wooden bed and teal pillows" },
    title: "Deluxe room with breakfast",
    merchant: "Harbour Point Hotel",
    category: "Travel",
    location: "Victoria Island, Lagos",
    description: "A quiet deluxe room facing the lagoon, ten minutes from the business district.",
    includes: ["Breakfast for two", "Airport pickup on request", "Pool and gym access"],
    price: 95000,
    unit: "night",
    maxQuantity: 14,
    cashbackRate: 0.05,
    dateLabel: "Check-in",
    leadDays: 1,
  },
  {
    id: "coastline-villa",
    photo: { src: "/images/offers/coastline-villa.jpg", alt: "White modern villa with a swimming pool" },
    title: "Beach villa, sleeps 6",
    merchant: "Coastline Stays",
    category: "Travel",
    location: "Lekki, Lagos",
    description: "Three-bedroom villa on the beach with a private pool and a cook on call.",
    includes: ["Private pool", "Daily cleaning", "Cook on call"],
    price: 150000,
    unit: "night",
    maxQuantity: 10,
    cashbackRate: 0.06,
    dateLabel: "Check-in",
    leadDays: 2,
  },
  {
    id: "skyroute-abuja",
    photo: { src: "/images/offers/skyroute-abuja.jpg", alt: "Airliner flying above the clouds" },
    title: "Lagos to Abuja return flight",
    merchant: "SkyRoute Airways",
    category: "Travel",
    location: "Lagos ⇄ Abuja",
    description: "Economy return ticket with one checked bag. Change the date once for free.",
    includes: ["23kg checked bag", "One free date change", "Seat selection"],
    price: 185000,
    unit: "ticket",
    maxQuantity: 6,
    cashbackRate: 0.03,
    dateLabel: "Departure",
    leadDays: 1,
  },
  {
    id: "westair-accra",
    photo: { src: "/images/offers/westair-accra.jpg", alt: "Airplane wing over white clouds" },
    title: "Lagos to Accra flight",
    merchant: "WestAir",
    category: "Travel",
    location: "Lagos → Accra",
    description: "One-way economy ticket to Kotoka International.",
    includes: ["23kg checked bag", "Meal on board"],
    price: 420000,
    unit: "ticket",
    maxQuantity: 6,
    cashbackRate: 0.025,
    dateLabel: "Departure",
    leadDays: 2,
  },
  {
    id: "cityride-airport",
    photo: { src: "/images/offers/cityride-airport.jpg", alt: "Black luxury sedan parked on a street" },
    title: "Airport transfer",
    merchant: "CityRide",
    category: "Transport",
    location: "Lagos",
    description: "Private car between the airport and anywhere on the Island or Mainland.",
    includes: ["Meet and greet", "Free waiting for 60 minutes"],
    price: 25000,
    unit: "trip",
    maxQuantity: 4,
    cashbackRate: 0.04,
    dateLabel: "Pickup",
    leadDays: 1,
  },
  {
    id: "cityride-day",
    photo: { src: "/images/offers/cityride-day.jpg", alt: "Inside a luxury car: steering wheel and dashboard" },
    title: "Car with driver, full day",
    merchant: "CityRide",
    category: "Transport",
    location: "Lagos",
    description: "An SUV with a driver for ten hours. Fuel included.",
    includes: ["10 hours", "Fuel included", "Bottled water"],
    price: 60000,
    unit: "day",
    maxQuantity: 7,
    cashbackRate: 0.04,
    dateLabel: "Date",
    leadDays: 1,
  },
  {
    id: "eko-live-vip",
    photo: { src: "/images/offers/eko-live-vip.jpg", alt: "Crowd in front of a lit concert stage" },
    title: "Afrobeats live, VIP",
    merchant: "Eko Live",
    category: "Entertainment",
    location: "Eko Convention Centre",
    description: "VIP standing with a separate bar and fast-track entry.",
    includes: ["Fast-track entry", "VIP bar", "Event merch"],
    price: 75000,
    unit: "ticket",
    maxQuantity: 8,
    cashbackRate: 0.07,
    dateLabel: "Event date",
    leadDays: 3,
  },
  {
    id: "screenhouse-premiere",
    photo: { src: "/images/offers/screenhouse-premiere.jpg", alt: "Rows of red cinema seats" },
    title: "Cinema premiere for two",
    merchant: "Screenhouse",
    category: "Entertainment",
    location: "Ikeja, Lagos",
    description: "Two premium recliner seats with popcorn and drinks.",
    includes: ["2 recliner seats", "Popcorn and drinks"],
    price: 18000,
    unit: "pair",
    maxQuantity: 4,
    cashbackRate: 0.08,
    dateLabel: "Show date",
    leadDays: 1,
  },
  {
    id: "ember-salt-tasting",
    photo: { src: "/images/offers/ember-salt-tasting.jpg", alt: "Plated dish at a fine-dining restaurant" },
    title: "Chef's tasting menu",
    merchant: "Ember & Salt",
    category: "Food",
    location: "Ikoyi, Lagos",
    description: "Seven courses of modern West African cooking.",
    includes: ["7 courses", "Welcome cocktail"],
    price: 45000,
    unit: "guest",
    maxQuantity: 10,
    cashbackRate: 0.06,
    dateLabel: "Reservation",
    leadDays: 1,
  },
  {
    id: "oasis-spa-day",
    photo: { src: "/images/offers/oasis-spa-day.jpg", alt: "Hot stone massage at a spa" },
    title: "Full spa day",
    merchant: "Oasis Spa",
    category: "Wellness",
    location: "Lekki, Lagos",
    description: "Massage, facial, steam room and lunch.",
    includes: ["60-minute massage", "Facial", "Lunch"],
    price: 65000,
    unit: "person",
    maxQuantity: 4,
    cashbackRate: 0.06,
    dateLabel: "Visit date",
    leadDays: 1,
  },
  {
    id: "greenhill-retreat",
    photo: { src: "/images/offers/greenhill-retreat.jpg", alt: "Woman doing yoga at sunset" },
    title: "Yoga retreat weekend",
    merchant: "Greenhill Retreats",
    category: "Wellness",
    location: "Ibadan",
    description: "Two nights, daily yoga, meals and a guided hike.",
    includes: ["2 nights", "All meals", "Daily classes"],
    price: 120000,
    unit: "person",
    maxQuantity: 4,
    cashbackRate: 0.05,
    dateLabel: "Arrival",
    leadDays: 5,
  },
  {
    id: "lakeside-golf",
    photo: { src: "/images/offers/lakeside-golf.jpg", alt: "Golf course seen from above" },
    title: "Golf day with caddie",
    merchant: "Lakeside Golf Club",
    category: "Sports",
    location: "Ikoyi, Lagos",
    description: "18 holes with a caddie, club hire and lunch at the clubhouse.",
    includes: ["18 holes", "Caddie", "Club hire"],
    price: 80000,
    unit: "player",
    maxQuantity: 4,
    cashbackRate: 0.04,
    dateLabel: "Tee day",
    leadDays: 1,
  },
  {
    id: "stadium-premium",
    photo: { src: "/images/offers/stadium-premium.jpg", alt: "Football stadium from the stands" },
    title: "Football match, premium seats",
    merchant: "Teslim Arena Tickets",
    category: "Sports",
    location: "Surulere, Lagos",
    description: "Covered premium seats on the halfway line.",
    includes: ["Covered seating", "Halfway line view"],
    price: 40000,
    unit: "ticket",
    maxQuantity: 6,
    cashbackRate: 0.05,
    dateLabel: "Match day",
    leadDays: 2,
  },
];

export const offerById = (id: string | null | undefined) => OFFERS.find((o) => o.id === id);
