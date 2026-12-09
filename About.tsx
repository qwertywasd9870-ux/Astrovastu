import Link from "@/components/Link";
import { useSeo } from "@/lib/seo";
import Reveal from "@/components/Reveal";
import { CtaBand, PageHero, SectionHead } from "@/components/ui";
import { SITE } from "@/lib/site";

const metadata = {
  title: "About Priti Vyas: Astrologer & Vastu Expert in Vadodara",
  description:
    "Meet Priti Vyas, Vedic astrologer and Vastu consultant at Shree AstroVastu, Alkapuri, Vadodara. Learn about her experience, expertise and her philosophy of practical, compassionate guidance.",
  alternates: { canonical: "/about" },
};

const EXPERTISE = [
  ["Janam Kundli & Dasha Analysis", "Birth chart interpretation, planetary periods, yogas and timing."],
  ["Kundli Matching", "Ashtakoot Guna Milan, Manglik review and compatibility beyond points."],
  ["Residential Vastu", "Homes, apartments and plots: entrances, zones and practical corrections."],
  ["Business & Commercial Vastu", "Shops, offices, clinics and factories: seating, cash flow and layout."],
  ["Muhurat Selection", "Auspicious timing for griha pravesh, weddings, launches and purchases."],
  ["Remedial Guidance", "Simple mantras, habits and lifestyle remedies, with no fear-based selling."],
];

const PHILOSOPHY = [
  ["Clarity over fear", "Astrology should empower, not frighten. Every reading ends with calm, practical next steps."],
  ["Practical Vastu", "Most homes can be improved by rearranging, not rebuilding. Demolition is a last resort."],
  ["Respect for your choices", "The stars show tendencies, you hold the free will. We guide, you decide."],
  ["Honest guidance", "Transparent fees, no unnecessary products and no exaggerated promises."],
];

export default function AboutPage() {
  useSeo(metadata);
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="A guide for the"
        accent="stars and the spaces you live in"
        lead={`${SITE.owner} brings together Vedic astrology and Vastu Shastra to help families and business owners in Vadodara make confident, well-timed decisions.`}
      />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              <svg viewBox="0 0 400 400" className="animate-spin-slow absolute inset-0 h-full w-full" aria-hidden>
                <defs>
                  <linearGradient id="ab" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#67e8f9" />
                    <stop offset="1" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
                <circle cx="200" cy="200" r="190" fill="none" stroke="url(#ab)" strokeWidth="1.2" opacity=".7" />
                <circle cx="200" cy="200" r="165" fill="none" stroke="url(#ab)" strokeWidth=".8" strokeDasharray="3 8" opacity=".6" />
                {Array.from({ length: 12 }).map((_, i) => {
                  const a = (i / 12) * Math.PI * 2;
                  return (
                    <g key={i}>
                      <line x1={200 + Math.cos(a) * 165} y1={200 + Math.sin(a) * 165} x2={200 + Math.cos(a) * 190} y2={200 + Math.sin(a) * 190} stroke="#67e8f9" strokeWidth="1.5" />
                      <circle cx={200 + Math.cos(a + 0.26) * 178} cy={200 + Math.sin(a + 0.26) * 178} r="3" fill="#c4b5fd" />
                    </g>
                  );
                })}
              </svg>
              <svg viewBox="0 0 400 400" className="animate-spin-slow-rev absolute inset-0 h-full w-full" aria-hidden>
                <rect x="95" y="95" width="210" height="210" fill="none" stroke="#60a5fa" strokeWidth=".9" opacity=".55" />
                <rect x="95" y="95" width="210" height="210" fill="none" stroke="#60a5fa" strokeWidth=".9" opacity=".55" transform="rotate(45 200 200)" />
              </svg>
              <div className="absolute inset-[22%] flex items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-[#1a1550]/80 to-[#070518]/90 shadow-[0_0_80px_-10px_rgba(139,92,246,0.7)] backdrop-blur-xl">
                <div className="text-center">
                  <p className="text-gradient font-display text-7xl font-semibold leading-none">PV</p>
                  <p className="mt-3 text-[0.6rem] uppercase tracking-[0.32em] text-cyan">Priti Vyas</p>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">Meet {SITE.owner}</p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="mt-5 font-display text-5xl leading-tight text-white md:text-6xl">
                Tradition, translated into <span className="text-gradient italic">everyday life</span>
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-mist/90">
                <p>
                  {SITE.owner} is a Vedic astrologer and Vastu consultant based at Alkapuri, Vadodara. With{" "}
                  {SITE.claims.years} years of practice and {SITE.claims.families} families guided, her approach is rooted
                  in classical Jyotish and Vastu Shastra, and expressed in plain, practical language.
                </p>
                <p>
                  Clients come to her at turning points: a marriage, a new home, a business launch, a career decision.
                  She helps them understand the timing and the space around them, so they move forward with confidence
                  and peace of mind.
                </p>
              </div>
            </Reveal>
            <Reveal delay={300}>
              <dl className="mt-9 grid grid-cols-3 gap-4">
                {[
                  [SITE.claims.years, "Years of practice"],
                  [SITE.claims.families, "Families guided"],
                  [<>{SITE.claims.rating}<span className="ml-1 text-2xl text-cyan">★</span></>, "Client rating"],
                ].map(([v, l]) => (
                  <div key={l as string} className="glass rounded-2xl p-5">
                    <dt className="font-display text-4xl text-white">{v}</dt>
                    <dd className="mt-1 text-[0.65rem] uppercase tracking-[0.18em] text-cyan">{l}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHead eyebrow="Expertise" title="What we" accent="specialise in" />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {EXPERTISE.map(([t, d], i) => (
            <Reveal key={t} delay={(i % 3) * 100}>
              <div className="glass glass-hover h-full rounded-3xl p-7">
                <span className="text-sm text-cyan">0{i + 1}</span>
                <h3 className="mt-3 font-display text-2xl text-white">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist/88">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <SectionHead eyebrow="Philosophy" title="How we" accent="work with you" center />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {PHILOSOPHY.map(([t, d], i) => (
            <Reveal key={t} delay={(i % 2) * 120}>
              <div className="glass flex gap-5 rounded-3xl p-7">
                <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan/25 to-violet/30 text-cyan">
                  ✦
                </span>
                <div>
                  <h3 className="font-display text-2xl text-white">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist/88">{d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="mt-10 text-center text-sm text-mist/80">
            Curious how consultations work?{" "}
            <Link href="/faq" className="text-cyan underline-offset-4 hover:underline">
              Read the FAQ
            </Link>{" "}
            or{" "}
            <Link href="/services" className="text-cyan underline-offset-4 hover:underline">
              view our services
            </Link>
            .
          </p>
        </Reveal>
      </section>

      <CtaBand />
    </>
  );
}
