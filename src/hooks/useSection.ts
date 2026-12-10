"use client";

import { usePathname } from "next/navigation";
import { pageInfo } from "@/constants/nav";

/** Heading and active nav item for the current page. */
export const useSection = () => pageInfo(usePathname());
