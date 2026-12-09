"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { U, chapters } from "@/lib/journey";

/**
 * A scroll chapter. While it crosses the viewport the camera travels from
 * waypoint `from` to waypoint `to` (fractional indices into POSES), so
 * the copy and the cosmos stay choreographed.
 */
export default function Chapter({
  from,
  to,
  id,
  className = "",
  children,
}: {
  from: number;
  to: number;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reg = { el, a: U(from), b: U(to) };
    chapters.add(reg);
    return () => {
      chapters.delete(reg);
    };
  }, [from, to]);
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}
