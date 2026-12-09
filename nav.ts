"use client";
import { usePathname as useNextPathname } from "next/navigation";

/** Current route path. */
export function usePathname() {
  return useNextPathname() ?? "/";
}
