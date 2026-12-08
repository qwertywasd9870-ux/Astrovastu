import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { CtaBand, PageHero, Stars, TestimonialCard } from "@/components/ui";
import { SITE, TESTIMONIALS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Client Reviews & Testimonials: Astrologer in Vadodara",
  description:
    "Read reviews from clients of Shree AstroVastu, Alkapuri, Vadodara: Janam Kundli, Kundli matching, home and business Vastu consultations with Priti Vyas.",
  alternates: { canonical: "/testimonials" },
};

export default function TestimonialsPage() {
  return (
    <>
      <PageHero
        eyebrow="Testimonials"
        title="Trust, built one"
        accent="consultation at a time"
        lead="Families and business owners across Vadodara, and abroad, share what their sessions with Priti Vyas meant to them."
      >
        <div className="glass inline-flex flex-wrap items-center gap-x-8 gap-y-4 rounded-3xl px-8 py-5">
          <div>
            <p className="font-display text-5xl text-white">{SITE.claims.rating}</p>
            <Stars n={5} />
          </div>
          <div className="hidden h-12 w-px bg-white/15 sm:block" />
          <div>
            <p className="font-display text-4xl text-white">{SITE.claims.families}</p>
            <p className="text-[0.65rem] uppercase tracking-[0.2em] text-cyan/80">Families guided</p>
          </div>
          <div className="hidden h-12 w-px bg-white/15 sm:block" />
          <div>
            <p className="font-display text-4xl text-white">{SITE.claims.years}</p>
            <p className="text-[0.65rem] uppercase tracking-[0.2em] text-cyan/80">Years of practice</p>
          </div>
        </div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-6 pb-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <TestimonialCard key={t.name} t={t} delay={(i % 3) * 110} />
          ))}
        </div>
        <Reveal>
          <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-mist/45">
            Individual experiences vary. Astrology and Vastu offer guidance, not guaranteed results.
          </p>
        </Reveal>
      </section>

      <CtaBand title="Start your own story" lead="Book a consultation and experience the clarity our clients talk about." />
    </>
  );
}
