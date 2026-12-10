
import Link from "@/components/Link";
import { usePathname } from "@/lib/nav";
import { useEffect, useRef, useState } from "react";
import { NAV, SITE, bookingLink, whatsappLink } from "@/lib/site";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="lm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="0.5" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="none" stroke="url(#lm)" strokeWidth="1.5" opacity=".7" />
      <circle cx="32" cy="32" r="21" fill="none" stroke="url(#lm)" strokeWidth="1" strokeDasharray="2 4" opacity=".6" />
      <path d="M32 9 L37.5 26.5 L55 32 L37.5 37.5 L32 55 L26.5 37.5 L9 32 L26.5 26.5 Z" fill="url(#lm)" />
    </svg>
  );
}

/** the Payment section of the hamburger menu: UPI / GPay number with one-tap copy, plus the steps and a screenshot shortcut */
function MenuPayment({ open, delay, close }: { open: boolean; delay: number; close: () => void }) {
  const [copied, setCopied] = useState(false);
  const number = SITE.payment.upiNumber;

  async function copy() {
    const plain = number.replace(/\s+/g, "");
    try {
      await navigator.clipboard.writeText(plain);
    } catch {
      const t = document.createElement("textarea");
      t.value = plain;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      try {
        document.execCommand("copy");
      } catch {
        /* nothing else to try */
      }
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section
      aria-labelledby="menu-payment"
      style={{ transitionDelay: open ? `${delay}ms` : "0ms" }}
      className={`glass mt-8 rounded-3xl p-5 transition-all duration-500 ${open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan/25 to-violet/25 text-lg text-cyan">₹</span>
        <div className="min-w-0">
          <p className="eyebrow !px-3 !py-1 !text-[0.56rem]">Payment</p>
          <h3 id="menu-payment" className="mt-1 font-display text-lg leading-tight text-white">
            UPI &amp; Google Pay
          </h3>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/30 p-3.5">
        <div className="min-w-0">
          <p className="text-[0.6rem] uppercase tracking-[0.25em] text-lilac">UPI / GPay number</p>
          <p className="mt-1 font-display text-xl tracking-wide text-white">{number}</p>
          <p className="mt-0.5 text-xs text-mist/75">{SITE.payment.payeeName}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          aria-live="polite"
          className="shrink-0 rounded-full border border-cyan/40 bg-cyan/10 px-4 py-2 text-xs font-semibold text-cyan active:scale-95"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Link href="/services#payment" onClick={close} className="btn btn-ghost !px-3 !py-2.5 !text-[0.78rem]">
          How to pay
        </Link>
        <a
          href={whatsappLink("Namaste, I have made the payment for my consultation. Sharing the screenshot here.")}
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
          className="btn btn-ghost !px-3 !py-2.5 !text-[0.78rem]"
        >
          Send screenshot
        </a>
      </div>
      <p className="mt-3 text-[0.7rem] leading-relaxed text-mist/70">Pay only after your slot is confirmed. We never ask for card details, OTPs or UPI PINs.</p>
    </section>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "py-2.5" : "py-3 md:py-5"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full px-3 py-2 transition-all sm:px-4 duration-500 md:px-6 ${
            scrolled ? "glass glass-strong mx-3 md:mx-auto" : "mx-3 md:mx-auto"
          }`}
        >
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3" onClick={() => setOpen(false)} aria-label="Shree AstroVastu home">
            <LogoMark size={34} />
            <span className="min-w-0 whitespace-nowrap leading-none">
              <span className="block font-display text-[1.12rem] font-bold sm:text-[1.3rem] tracking-tight text-white">
                Shree <span className="text-gradient">AstroVastu</span>
              </span>
              <span className="mt-1 block text-[0.5rem] uppercase tracking-[0.28em] sm:text-[0.58rem] sm:tracking-[0.34em] text-cyan">
                {SITE.tagline}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`relative rounded-full px-3.5 py-2 text-[0.9rem] font-semibold tracking-wide transition-colors ${
                  isActive(n.href) ? "text-white [text-shadow:0_0_18px_rgba(46,230,255,.9)]" : "text-mist/88 hover:text-white"
                }`}
              >
                {n.label}
                {isActive(n.href) && (
                  <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-cyan via-sky to-violet shadow-[0_0_10px_rgba(46,230,255,.9)]" />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {/* wrapper spans do the show/hide: .btn sets its own display and would beat a utility on the link */}
            <span className="hidden sm:block">
              <a href={bookingLink()} target="_blank" rel="noopener noreferrer" className="btn btn-primary !px-5 !py-2.5 !text-[0.8rem]">
                Book Consultation
              </a>
            </span>
            <span className="sm:hidden">
              <a href={bookingLink()} target="_blank" rel="noopener noreferrer" className="btn btn-primary !px-4 !py-2.5 !text-[0.78rem]">
                Book
              </a>
            </span>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="relative flex h-10 w-10 shrink-0 items-center sm:h-11 sm:w-11 justify-center rounded-full border border-white/15 bg-white/5 lg:hidden"
            >
              <span
                className={`absolute h-px w-5 bg-white transition-transform duration-300 ${
                  open ? "rotate-45" : "-translate-y-1.5"
                }`}
              />
              <span className={`absolute h-px w-5 bg-white transition-opacity ${open ? "opacity-0" : ""}`} />
              <span
                className={`absolute h-px w-5 bg-white transition-transform duration-300 ${
                  open ? "-rotate-45" : "translate-y-1.5"
                }`}
              />
            </button>
          </div>
        </div>
        <div
          ref={bar}
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-cyan via-sky to-violet"
          style={{ transform: "scaleX(0)" }}
        />
      </header>

      {/* mobile menu: scrolls on short screens so the payment section is always reachable */}
      <div
        data-lenis-prevent
        className={`fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-[#03020c]/[0.985] transition-all duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="flex min-h-full flex-col justify-center px-7 pb-[max(2rem,env(safe-area-inset-bottom))] pt-24">
          <nav className="flex flex-col gap-0.5" aria-label="Mobile">
            {NAV.map((n, i) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${i * 50}ms` : "0ms" }}
                className={`font-display text-[2rem] font-semibold leading-tight transition-all duration-500 sm:text-4xl ${
                  open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                } ${isActive(n.href) ? "text-gradient" : "text-white/85"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <a href={bookingLink()} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="btn btn-primary mt-7 self-start">
            Book Consultation
          </a>
          <MenuPayment open={open} delay={NAV.length * 50 + 40} close={() => setOpen(false)} />
          <p className="mt-6 text-sm text-mist/80">{SITE.phoneDisplay} · Alkapuri, Vadodara</p>
        </div>
      </div>
    </>
  );
}
