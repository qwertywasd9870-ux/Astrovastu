
import { useEffect, useRef, type ReactNode, type ElementType } from "react";
import { boot } from "@/lib/boot";

export default function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let io: IntersectionObserver | undefined;
    // nothing animates in behind the loading veil: it all begins as the veil lifts
    const off = boot.onReveal(() => {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            // a block the visitor flung straight past (above the viewport now) must be shown too, never left blank on the way back
            if (e.isIntersecting || e.boundingClientRect.top < (e.rootBounds?.top ?? 0)) {
              e.target.classList.add("in");
              obs.unobserve(e.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      );
      obs.observe(el);
      io = obs;
    });
    return () => {
      off();
      io?.disconnect();
    };
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      {children}
    </Tag>
  );
}
