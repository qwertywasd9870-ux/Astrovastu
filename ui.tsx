"use client";

import Link from "@/components/Link";
import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { SITE, Service, Testimonial, formatINR, whatsappLink } from "@/lib/site";

/** Concentric neon orbits used as quiet decoration behind panels. */
export function OrbitRings({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden fill="none">
      <defs>
        <linearGradient id="orbit-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2ee6ff" />
          <stop offset="1" stopColor="#9d6bff" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="196" stroke="url(#orbit-g)" strokeWidth="1" opacity=".5" />
      <circle cx="200" cy="200" r="150" stroke="url(#orbit-g)" strokeWidth="1" strokeDasharray="2 7" opacity=".6" />
      <circle cx="200" cy="200" r="104" stroke="url(#orbit-g)" strokeWidth="1" opacity=".4" />
      <circle cx="200" cy="200" r="58" stroke="url(#orbit-g)" strokeWidth="1" strokeDasharray="1 5" opacity=".7" />
      <circle cx="372" cy="150" r="4" fill="#2ee6ff" />
      <circle cx="64" cy="268" r="3" fill="#cdbfff" />
      <circle cx="240" cy="48" r="2.5" fill="#fff" />
    </svg>
  );
}

export function PageHero({
  eyebrow,
  title,
  accent,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  lead: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative mx-auto max-w-7xl px-6 pb-14 pt-36 md:pb-20 md:pt-48">
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <Reveal delay={100}>
        <h1 className="mt-7 max-w-5xl font-display text-[clamp(2.7rem,7vw,5.6rem)] font-semibold leading-[1] text-white">
          {title} {accent && <span className="text-gradient italic">{accent}</span>}
        </h1>
      </Reveal>
      <Reveal delay={220}>
        <p className="lead mt-7 max-w-2xl text-lg leading-relaxed md:text-xl">{lead}</p>
      </Reveal>
      {children && (
        <Reveal delay={320} className="mt-9">
          {children}
        </Reveal>
      )}
      <Reveal delay={420}>
        <div className="divider-glow mt-14 max-w-3xl" />
      </Reveal>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  accent,
  lead,
  center = false,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  lead?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <Reveal delay={90}>
        <h2 className="mt-6 font-display text-[clamp(2.1rem,4.8vw,3.8rem)] font-semibold leading-[1.04] text-white">
          {title} {accent && <span className="text-gradient italic">{accent}</span>}
        </h2>
      </Reveal>
      {lead && (
        <Reveal delay={180}>
          <p className="lead mt-5 text-base leading-relaxed md:text-lg">{lead}</p>
        </Reveal>
      )}
    </div>
  );
}

export function Stars({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 text-base ${className}`} aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= n ? "text-cyan [text-shadow:0_0_12px_rgba(46,230,255,.8)]" : "text-white/20"}>
          ★
        </span>
      ))}
    </span>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="mt-1 h-4 w-4 shrink-0" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="9" stroke="#2ee6ff" strokeOpacity=".45" />
      <path d="M6 10.3l2.8 2.7L14 7.6" stroke="#2ee6ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ServiceCard({ s, delay = 0, detailed = false }: { s: Service; delay?: number; detailed?: boolean }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article
        className={`glass glass-hover relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-7 md:p-8 ${
          s.popular ? "glass-strong shadow-[0_0_80px_-20px_rgba(157,107,255,0.7)]" : ""
        }`}
      >
        <div
          className={`pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl ${
            s.popular ? "bg-violet/35" : "bg-cyan/12"
          }`}
        />
        <div className="relative flex items-start justify-between">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan/40 bg-gradient-to-br from-cyan/20 to-violet/25 font-display text-3xl text-white shadow-[0_0_30px_-6px_rgba(46,230,255,0.7)]">
            {s.glyph}
          </span>
          {s.popular && (
            <span className="rounded-full bg-gradient-to-r from-cyan to-violet px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#05031a] shadow-[0_0_24px_-2px_rgba(157,107,255,0.9)]">
              ★ Most chosen
            </span>
          )}
        </div>
        <h3 className="relative mt-7 font-display text-[1.75rem] font-semibold leading-tight text-white">{s.name}</h3>
        <p className="relative mt-3 text-[0.95rem] leading-relaxed text-mist/88">{s.short}</p>

        {detailed && (
          <ul className="relative mt-6 space-y-3 text-[0.92rem] leading-snug text-mist/92">
            {s.includes.map((i) => (
              <li key={i} className="flex gap-3">
                <Check />
                {i}
              </li>
            ))}
          </ul>
        )}
        {detailed && (
          <p className="relative mt-5 rounded-xl border border-violet/25 bg-violet/10 px-4 py-3 text-[0.82rem] leading-snug text-lilac">
            <span className="font-semibold text-white">Best for · </span>
            {s.bestFor}
          </p>
        )}

        <div className="relative mt-auto flex items-end justify-between gap-4 pt-8">
          <div>
            <p className="text-gradient font-display text-[2.6rem] font-bold leading-none">{formatINR(s.price)}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-mist/75">{s.duration}</p>
          </div>
          <Link
            href={`/contact?service=${s.slug}#book`}
            className={`btn !px-5 !py-3 !text-[0.85rem] ${s.popular ? "btn-primary" : "btn-ghost"}`}
            aria-label={`Book ${s.name}`}
          >
            Book now →
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

export function TestimonialCard({ t, delay = 0 }: { t: Testimonial; delay?: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <figure className="glass glass-hover relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-7 md:p-8">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-2 -top-6 font-accent text-[9rem] italic leading-none text-violet/25"
        >
          “
        </span>
        <Stars n={t.rating} />
        <blockquote className="relative mt-5 flex-1 text-[1rem] leading-[1.75] text-mist/95">{t.quote}</blockquote>
        <figcaption className="relative mt-7 flex items-center gap-3.5 border-t border-white/12 pt-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-cyan to-violet font-display text-lg font-bold text-[#05031a] shadow-[0_0_24px_-2px_rgba(46,230,255,0.7)]">
            {t.name[0]}
          </span>
          <span>
            <span className="block text-[0.95rem] font-semibold text-white">{t.name}</span>
            <span className="block text-[0.8rem] text-mist/80">
              {t.place} · {t.service}
            </span>
          </span>
        </figcaption>
      </figure>
    </Reveal>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div
      className="relative overflow-hidden border-y border-white/10 bg-[#05041a]/55 py-5 backdrop-blur-md [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
      aria-hidden
    >
      <div className="marquee">
        {row.map((t, i) => (
          <span
            key={i}
            className="mx-7 flex items-center gap-7 font-display text-lg font-medium uppercase tracking-[0.22em] text-mist/85"
          >
            {t}
            <span className="animate-twinkle text-cyan" style={{ animationDelay: `${(i % 6) * 0.3}s` }}>
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function CtaBand({
  title = "Ready to design your destiny?",
  lead = "Book an online or in-person consultation with Priti Vyas and take the first step towards clarity.",
}: {
  title?: string;
  lead?: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <Reveal>
        <div className="glass glass-strong relative overflow-hidden rounded-[2.25rem] px-8 py-16 text-center md:px-16 md:py-24">
          <OrbitRings className="animate-spin-slow pointer-events-none absolute left-1/2 top-1/2 h-[46rem] w-[46rem] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-70" />
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-cyan/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-violet/30 blur-3xl" />
          <p className="eyebrow relative">{SITE.tagline}</p>
          <h2 className="relative mx-auto mt-6 max-w-3xl font-display text-[clamp(2.1rem,5vw,3.8rem)] font-semibold leading-[1.05] text-white">
            {title}
          </h2>
          <p className="lead relative mx-auto mt-5 max-w-xl text-lg">{lead}</p>
          <div className="relative mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/contact#book" className="btn btn-primary">
              Book Consultation
            </Link>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
