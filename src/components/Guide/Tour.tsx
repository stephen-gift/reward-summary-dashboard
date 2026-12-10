"use client";

import { Box, Button, Flex, HStack, Text } from "@chakra-ui/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { create } from "zustand";
import { useHydrated } from "@/hooks/useHydrated";
import { CLEARING_DAYS, MIN_CASHOUT } from "@/utils/rewards";
import { formatMoney } from "@/utils/formatAmount";
import { useAppStore } from "../../../store";

type TourStep = {
  /** The page this stop is on. The tour navigates there first. */
  route: string;
  /** CSS selectors tried in order; the first visible match is highlighted. None = a centred card. */
  targets?: string[];
  title: string;
  body: string;
};

const STEPS: TourStep[] = [
  {
    route: "/",
    title: "Welcome to Balanceé",
    body: "Earn cashback every time you book a hotel, flight, ride or event. Here's a one-minute tour of how it works.",
  },
  {
    route: "/",
    targets: ['[data-tour="balance"]'],
    title: "Your cashback wallet",
    body: "Available is yours to cash out or spend. Pending is cashback from bookings that haven't cleared yet.",
  },
  {
    route: "/",
    targets: ['[data-tour="on-the-way"]'],
    title: "Cashback on the way",
    body: `Each booking's cashback clears ${CLEARING_DAYS} days after the stay or event. This shows what's coming and when.`,
  },
  {
    route: "/",
    targets: ['[data-tour="nav/explore"]'],
    title: "Find a deal",
    body: "Hotels, flights, rides, events and more. Every deal shows its cashback rate up front.",
  },
  {
    route: "/explore",
    targets: ['[data-tour="deals"] > :first-child'],
    title: "Pick a deal",
    body: "The badge is the cashback you'll earn. Open a deal to choose a date and see exactly what you'll get back before you pay.",
  },
  {
    route: "/bookings",
    targets: ['[data-tour="bookings"] > :first-child', '[data-tour="bookings"]'],
    title: "Track every booking",
    body: "See when each booking's cashback clears, open the receipt, or cancel. Cancelling reverses that booking's cashback.",
  },
  {
    route: "/wallet",
    targets: ['[data-tour="cashout"]'],
    title: "Cash out to your bank",
    body: `Send available cashback to a saved account from ${formatMoney(MIN_CASHOUT)}, or use it at checkout to pay for your next booking.`,
  },
  {
    route: "/wallet",
    targets: ['[data-tour="demo"]', '[data-tour="account"]'],
    title: "Try it without waiting",
    body: "This is a demo. Skip ahead 7 days to watch cashback clear, or reset to start fresh. You can replay this tour from the account menu.",
  },
];

/** Which stop the tour is on; null when it isn't running. Not saved, so a reload ends a tour. */
export const useTour = create<{ step: number | null; go: (step: number | null) => void }>((set) => ({
  step: null,
  go: (step) => set({ step }),
}));

type Rect = { top: number; left: number; width: number; height: number };

const PAD = 8;
const GAP = 14;
const EDGE = 16;

const findTarget = (selectors?: string[]) => {
  for (const sel of selectors ?? []) {
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
};

/** The hole in the dimmed screen, clamped to the viewport and padded a little. */
const holeFor = (el: HTMLElement): Rect => {
  const r = el.getBoundingClientRect();
  const top = Math.max(r.top - PAD, 4);
  const left = Math.max(r.left - PAD, 4);
  const bottom = Math.min(r.bottom + PAD, window.innerHeight - 4);
  const right = Math.min(r.right + PAD, window.innerWidth - 4);
  return { top, left, width: Math.max(right - left, 0), height: Math.max(bottom - top, 0) };
};

const centre = (): Rect => ({ top: window.innerHeight / 2, left: window.innerWidth / 2, width: 0, height: 0 });
const sameRect = (a: Rect | null, b: Rect) =>
  !!a && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;

/**
 * Guided tour: dims the app, glides a spotlight to each feature (changing page
 * when it needs to) and explains it in a card with Back, Next and Skip.
 * Starts on the first visit; the account menu replays it.
 */
const Tour = () => {
  const { step, go } = useTour();
  const seen = useAppStore((s) => s.guideDismissed);
  const setSeen = useAppStore((s) => s.setGuideDismissed);
  const hydrated = useHydrated();
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [hole, setHole] = useState<Rect | null>(null);
  const [ready, setReady] = useState(false);
  const [cardH, setCardH] = useState(220);
  const [vw, setVw] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const current = step === null ? null : STEPS[step];
  const isLast = step === STEPS.length - 1;

  // First visit: start on its own once the saved data has loaded.
  useEffect(() => {
    if (!hydrated || seen || step !== null) return;
    const t = setTimeout(() => go(0), 600);
    return () => clearTimeout(t);
  }, [hydrated, seen, step, go]);

  const finish = useCallback(() => {
    go(null);
    setSeen(true);
    setHole(null);
    setReady(false);
  }, [go, setSeen]);

  // Go to the stop's page, wait for its element, bring it into view, then follow it
  // every frame so the spotlight stays put through scrolling, resizing and late layout.
  useEffect(() => {
    if (!current) return;
    setReady(false);
    if (pathname !== current.route) {
      router.push(current.route);
      return;
    }
    if (!current.targets) {
      setHole(centre());
      setReady(true);
      return;
    }

    let frame = 0;
    let el: HTMLElement | null = null;
    const started = performance.now();

    const tick = () => {
      if (!el || !el.isConnected) {
        el = findTarget(current.targets);
        if (el) {
          const r = el.getBoundingClientRect();
          const fits = r.top >= 80 && r.bottom <= window.innerHeight - 120;
          const behavior = reduceMotion ? "auto" : "smooth";
          // Big sections go to the top (under the sticky header) so the card has room below.
          if (r.height > window.innerHeight * 0.3) window.scrollTo({ top: window.scrollY + r.top - 84, behavior });
          else if (!fits) el.scrollIntoView({ block: "center", behavior });
          setReady(true);
        } else if (performance.now() - started > 3000) {
          setHole(centre()); // Nothing to point at (e.g. an empty list): show the card in the middle.
          setReady(true);
          return;
        }
      }
      if (el) {
        const next = holeFor(el);
        setHole((prev) => (sameRect(prev, next) ? prev : next));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [current, pathname, router, reduceMotion]);

  // Measure the card so it can sit above or below the spotlight.
  useLayoutEffect(() => {
    const update = () => {
      setVw(window.innerWidth);
      if (cardRef.current) setCardH(cardRef.current.offsetHeight);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [step, ready]);

  // Keyboard: arrows move, Escape skips. Focus the main button on each stop.
  useEffect(() => {
    if (step === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight") (isLast ? finish() : go(step + 1));
      else if (e.key === "ArrowLeft" && step > 0) go(step - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, isLast, go, finish]);

  useEffect(() => {
    if (ready) nextRef.current?.focus({ preventScroll: true });
  }, [ready, step]);

  if (step === null || !current) return null;

  // Card placement: below the spotlight if it fits, else above, else pinned to the bottom.
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const cardW = Math.min(360, vw - EDGE * 2);
  let cardTop = vh / 2 - cardH / 2;
  let cardLeft = vw / 2 - cardW / 2;
  let spot = hole;
  if (hole && hole.width > 0) {
    const below = hole.top + hole.height + GAP;
    const above = hole.top - GAP - cardH;
    const right = hole.left + hole.width + GAP;
    const left = hole.left - GAP - cardW;
    const besideTop = Math.min(Math.max(hole.top, EDGE), vh - cardH - EDGE);
    cardLeft = Math.min(Math.max(hole.left + hole.width / 2 - cardW / 2, EDGE), vw - cardW - EDGE);
    if (below + cardH <= vh - EDGE) cardTop = below;
    else if (above >= EDGE) cardTop = above;
    else if (right + cardW <= vw - EDGE) [cardTop, cardLeft] = [besideTop, right];
    else if (left >= EDGE) [cardTop, cardLeft] = [besideTop, left];
    else {
      // No room anywhere (phones): pin the card to the bottom and end the spotlight just above it.
      cardTop = vh - cardH - EDGE;
      spot = { ...hole, height: Math.max(Math.min(hole.height, cardTop - GAP - hole.top), 48) };
    }
  }

  const spring = reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 26, mass: 0.9 };
  const titleId = `tour-title-${step}`;

  return (
    <Box pos="fixed" inset={0} zIndex={1500} aria-live="polite">
      {/* Blocks clicks on the app while the tour is open. */}
      <Box pos="absolute" inset={0} onClick={(e) => e.stopPropagation()} />

      {/* The spotlight: a rounded hole whose huge shadow dims everything else. */}
      {spot && (
        <motion.div
          aria-hidden
          initial={reduceMotion ? false : { top: 0, left: 0, width: vw, height: vh, opacity: 0 }}
          animate={{ ...spot, opacity: 1 }}
          transition={spring}
          style={{
            position: "fixed",
            borderRadius: spot.width > 0 ? 20 : 0,
            boxShadow: "0 0 0 9999px rgba(8, 14, 11, 0.66), 0 0 0 2px rgba(200, 241, 105, 0.9)",
            pointerEvents: "none",
          }}
        />
      )}

      <AnimatePresence mode="wait">
        {ready && (
          <motion.div
            key={step}
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, delay: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
            style={{ position: "fixed", top: cardTop, left: cardLeft, width: cardW }}
          >
            <Box bg="surface" borderRadius="2xl" p={5} boxShadow="0 24px 60px -12px rgba(0,0,0,0.45)" borderWidth="1px" borderColor="line">
              <Flex justify="space-between" align="center" mb={3}>
                <HStack spacing={1.5} aria-label={`Step ${step + 1} of ${STEPS.length}`}>
                  {STEPS.map((_, i) => (
                    <Box
                      key={i}
                      h="6px"
                      w={i === step ? "18px" : "6px"}
                      borderRadius="full"
                      bg={i <= step ? "accent" : "line"}
                      transition="all 0.25s"
                    />
                  ))}
                </HStack>
                {!isLast && (
                  <Button variant="link" size="sm" color="muted" fontWeight={500} onClick={finish}>
                    Skip tour
                  </Button>
                )}
              </Flex>

              <Text id={titleId} fontWeight={700} fontSize="lg" letterSpacing="-0.01em">
                {current.title}
              </Text>
              <Text fontSize="sm" color="muted" mt={1.5}>
                {current.body}
              </Text>

              <Flex justify="space-between" align="center" mt={5}>
                <Text fontSize="xs" color="muted">
                  {step + 1} of {STEPS.length}
                </Text>
                <HStack spacing={2}>
                  {step > 0 && (
                    <Button size="sm" variant="ghost" onClick={() => go(step - 1)}>
                      Back
                    </Button>
                  )}
                  <Button ref={nextRef} size="sm" onClick={() => {
                      if (!isLast) return go(step + 1);
                      finish();
                      router.push("/explore");
                    }}
                  >
                    {step === 0 ? "Show me around" : isLast ? "Start exploring" : "Next"}
                  </Button>
                </HStack>
              </Flex>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
};

export default Tour;
