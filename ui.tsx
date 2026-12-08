import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { SITE, Service, Testimonial, formatINR, whatsappLink } from "@/lib/site";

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
    <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-36 md:pb-24 md:pt-48">
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <Reveal delay={100}>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.8rem,7vw,5.8rem)] font-medium leading-[0.98] text-white">
          {title} {accent && <span className="text-gradient italic">{accent}</span>}
        </h1>
      </Reveal>
      <Reveal delay={220}>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-mist/75">{lead}</p>
      </Reveal>
      {children && (
        <Reveal delay={320} className="mt-9">
          {children}
        </Reveal>
      )}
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
        <p className={`eyebrow ${center ? "justify-center" : ""}`}>{eyebrow}</p>
      </Reveal>
      <Reveal delay={90}>
        <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.02] text-white">
          {title} {accent && <span className="text-gradient italic">{accent}</span>}
        </h2>
      </Reveal>
      {lead && (
        <Reveal delay={180}>
          <p className="mt-5 text-base leading-relaxed text-mist/70 md:text-lg">{lead}</p>
        </Reveal>
      )}
    </div>
  );
}

export function Stars({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 text-sm ${className}`} aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= n ? "text-cyan" : "text-white/20"}>
          ★
        </span>
      ))}
    </span>
  );
}

export function ServiceCard({ s, delay = 0, detailed = false }: { s: Service; delay?: number; detailed?: boolean }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article
        className={`glass glass-hover relative flex h-full flex-col overflow-hidden rounded-3xl p-7 md:p-8 ${
          s.popular ? "!border-violet/60" : ""
        }`}
      >
        {s.popular && (
          <span className="absolute right-5 top-5 rounded-full bg-gradient-to-r from-cyan to-violet px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#05031a]">
            Most chosen
          </span>
        )}
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet/20 blur-3xl" />
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan/30 bg-gradient-to-br from-cyan/15 to-violet/15 font-display text-3xl text-cyan">
          {s.glyph}
        </span>
        <h3 className="mt-6 font-display text-3xl leading-tight text-white">{s.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-mist/70">{s.short}</p>

        {detailed && (
          <ul className="mt-6 space-y-2.5 text-sm text-mist/80">
            {s.includes.map((i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-1 text-cyan">✦</span>
                {i}
              </li>
            ))}
          </ul>
        )}
        {detailed && <p className="mt-5 text-xs italic text-lilac/80">Best for: {s.bestFor}</p>}

        <div className="mt-auto flex items-end justify-between gap-4 pt-8">
          <div>
            <p className="text-gradient font-display text-4xl font-semibold">{formatINR(s.price)}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-mist/50">{s.duration}</p>
          </div>
          <Link
            href={`/contact?service=${s.slug}#book`}
            className="btn btn-ghost !px-5 !py-2.5 !text-[0.8rem]"
            aria-label={`Book ${s.name}`}
          >
            Book →
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

export function TestimonialCard({ t, delay = 0 }: { t: Testimonial; delay?: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <figure className="glass glass-hover flex h-full flex-col rounded-3xl p-7 md:p-8">
        <div className="flex items-center justify-between">
          <Stars n={t.rating} />
          <span className="font-display text-5xl leading-none text-violet/60">“</span>
        </div>
        <blockquote className="mt-3 flex-1 text-[0.96rem] leading-relaxed text-mist/85">{t.quote}</blockquote>
        <figcaption className="mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan to-violet font-display text-lg font-semibold text-[#05031a]">
            {t.name[0]}
          </span>
          <span>
            <span className="block text-sm font-semibold text-white">{t.name}</span>
            <span className="block text-xs text-mist/55">
              {t.place} · {t.service}
            </span>
          </span>
        </figcaption>
      </figure>
    </Reveal>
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
        <div className="glass relative overflow-hidden rounded-[2rem] px-8 py-14 text-center md:px-16 md:py-20">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-violet/25 blur-3xl" />
          <p className="eyebrow justify-center">{SITE.tagline}</p>
          <h2 className="relative mx-auto mt-5 max-w-3xl font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] text-white">
            {title}
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl text-mist/70">{lead}</p>
          <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
