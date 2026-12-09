import Link from "@/components/Link";
import { useSeo } from "@/lib/seo";
import Reveal from "@/components/Reveal";
import { CtaBand, PageHero, SectionHead } from "@/components/ui";
import { POSTS } from "@/lib/posts";
import { DIRECTIONS } from "@/lib/site";

const metadata = {
  title: "Vastu Tips & Astrology Articles for Vadodara Homes",
  description:
    "Practical Vastu Shastra tips and Vedic astrology guides from Priti Vyas: main entrance direction, kitchen Vastu, business Vastu, Janam Kundli and Kundli matching explained.",
  alternates: { canonical: "/vastu-tips" },
};

const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function VastuTipsPage() {
  useSeo(metadata);
  const [featured, ...rest] = POSTS;
  return (
    <>
      <PageHero
        eyebrow="Vastu tips & guides"
        title="Wisdom for your"
        accent="home, business and birth chart"
        lead="Straightforward articles on Vastu Shastra and Vedic astrology, written for families and business owners in Vadodara."
      />

      <section className="mx-auto max-w-7xl px-6 pb-12">
        <Reveal>
          <Link href={`/vastu-tips/${featured.slug}`} className="glass glass-hover group relative block overflow-hidden rounded-[2rem] p-8 md:p-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-violet/25 blur-3xl" />
            <span className="rounded-full border border-cyan/40 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-cyan">
              Featured · {featured.category}
            </span>
            <h2 className="relative mt-6 max-w-3xl font-display text-4xl leading-tight text-white md:text-6xl">{featured.title}</h2>
            <p className="relative mt-5 max-w-2xl text-mist/88">{featured.description}</p>
            <p className="relative mt-7 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-mist/72">
              {fmt(featured.date)} · {featured.readMinutes} min read
              <span className="text-cyan transition-transform group-hover:translate-x-1">Read →</span>
            </p>
          </Link>
        </Reveal>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 100} className="h-full">
              <Link href={`/vastu-tips/${p.slug}`} className="glass glass-hover group flex h-full flex-col rounded-3xl p-7">
                <span className={`text-[0.62rem] font-semibold uppercase tracking-[0.22em] ${p.category === "Vastu" ? "text-cyan" : "text-lilac"}`}>
                  {p.category}
                </span>
                <h3 className="mt-4 font-display text-[1.7rem] leading-tight text-white">{p.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-mist/84">{p.description}</p>
                <p className="mt-6 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-mist/70">
                  {fmt(p.date)} · {p.readMinutes} min
                  <span className="text-cyan transition-transform group-hover:translate-x-1">→</span>
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHead
          eyebrow="Quick reference"
          title="The eight directions"
          accent="at a glance"
          lead="A one-minute primer on what each direction traditionally governs in Vastu Shastra."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DIRECTIONS.map((d, i) => (
            <Reveal key={d.dir} delay={(i % 4) * 80}>
              <div className="glass h-full rounded-2xl p-6">
                <p className="text-[0.62rem] uppercase tracking-[0.22em] text-cyan">{d.ruler}</p>
                <h3 className="mt-2 font-display text-2xl text-white">{d.dir}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist/84">{d.tip}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaBand
        title="Want Vastu advice for your own space?"
        lead="General tips only go so far. Share your floor plan and get a personalised Vastu consultation."
      />
    </>
  );
}
