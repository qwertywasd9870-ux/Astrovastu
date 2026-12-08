import Link from "next/link";
import Reveal from "@/components/Reveal";
import BookingForm from "@/components/BookingForm";
import PaymentInfo from "@/components/PaymentInfo";
import VastuCompass from "@/components/VastuCompass";
import { Marquee, SectionHead, ServiceCard, TestimonialCard } from "@/components/ui";
import { WhatsAppIcon } from "@/components/WhatsAppFloat";
import { BENEFITS, DIRECTIONS, PROCESS, SERVICES, SITE, TESTIMONIALS, whatsappLink } from "@/lib/site";

const TICKER = [
  "Surya",
  "Chandra",
  "Mangal",
  "Budh",
  "Guru",
  "Shukra",
  "Shani",
  "Rahu",
  "Ketu",
  "Janam Kundli",
  "Vastu Shastra",
  "Muhurat",
];

export default function HomePage() {
  return (
    <>
      {/* ───────────── HERO: the whole galaxy hangs in the distance ───────────── */}
      <section className="relative flex min-h-screen items-center">
        <div className="mx-auto w-full max-w-7xl px-6 pb-28 pt-32">
          <Reveal>
            <p className="eyebrow">Astrologer &amp; Vastu Expert · Alkapuri, Vadodara</p>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mt-8 font-display text-[clamp(3.5rem,10vw,9rem)] font-semibold leading-[0.92] tracking-tight text-white">
              Design
              <br />
              Your <span className="text-gradient italic">Destiny</span>
            </h1>
          </Reveal>
          <Reveal delay={260}>
            <p className="lead mt-8 max-w-xl text-lg leading-relaxed md:text-xl">
              Vedic astrology and Vastu Shastra consultations with{" "}
              <strong className="font-semibold text-white">{SITE.owner}</strong>. Read your birth chart, harmonise your
              space and choose the right moment, in person or online.
            </p>
          </Reveal>
          <Reveal delay={380}>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact#book" className="btn btn-primary">
                Book Consultation
                <span aria-hidden>→</span>
              </Link>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                <WhatsAppIcon className="h-5 w-5 text-[#25d366]" />
                WhatsApp {SITE.phoneDisplay}
              </a>
            </div>
          </Reveal>
          <Reveal delay={500}>
            <dl className="mt-14 grid max-w-xl grid-cols-3 gap-3 sm:gap-4">
              {[
                [SITE.claims.families, "Families guided"],
                [SITE.claims.years, "Years of practice"],
                [
                  <>
                    {SITE.claims.rating}
                    <span className="ml-1 text-xl text-cyan">★</span>
                  </>,
                  "Client rating",
                ],
              ].map(([v, l]) => (
                <div key={l as string} className="glass rounded-2xl px-4 py-4 sm:px-5">
                  <dt className="font-display text-3xl font-bold text-white sm:text-4xl">{v}</dt>
                  <dd className="mt-1 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-cyan sm:text-[0.7rem]">
                    {l}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-3">
          <span className="text-[0.66rem] font-semibold uppercase tracking-[0.38em] text-mist/85">
            Scroll to dive into the galaxy
          </span>
          <span className="relative h-12 w-px overflow-hidden bg-white/20">
            <span className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-cyan to-violet [animation:scroll-cue_2s_ease-in-out_infinite]" />
          </span>
        </div>
      </section>

      <Marquee items={TICKER} />

      {/* ───────────── BENEFITS: skimming the outer halo ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-28 md:py-36">
        <SectionHead
          eyebrow="Why consult"
          title="Nine planets."
          accent="One clear path."
          lead="The Navagraha shape the rhythm of your life: when to begin, when to wait, where to invest your energy. We translate that sky into decisions you can act on."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b, i) => (
            <Reveal key={b.title} delay={i * 110} className="h-full">
              <div className="glass glass-hover group relative h-full overflow-hidden rounded-[1.75rem] p-7">
                <span className="index-num absolute right-5 top-3 text-6xl">0{i + 1}</span>
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan/40 bg-gradient-to-br from-cyan/20 to-violet/25 font-display text-3xl text-white shadow-[0_0_28px_-6px_rgba(46,230,255,0.7)]">
                  {b.glyph}
                </span>
                <h3 className="mt-7 font-display text-[1.45rem] font-semibold leading-tight text-white">{b.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-mist/90">{b.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── PROCESS: crossing the spiral arm ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <SectionHead eyebrow="How it works" title="Three steps from" accent="question to clarity" center />
        <div className="relative mt-20 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-cyan/0 via-cyan/70 to-violet/0 md:block" />
          {PROCESS.map((p, i) => (
            <Reveal key={p.step} delay={i * 130} className="h-full">
              <div className="glass relative h-full rounded-[1.75rem] px-8 pb-9 pt-14">
                <span className="absolute left-1/2 top-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cyan/60 bg-[#06051f] font-display text-lg font-bold text-cyan shadow-[0_0_34px_-2px_rgba(46,230,255,0.85)]">
                  {p.step}
                </span>
                <h3 className="text-center font-display text-[1.6rem] font-semibold leading-tight text-white">
                  {p.title}
                </h3>
                <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-mist/90">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── SERVICES: inside the nursery ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-28 md:py-36">
        <SectionHead
          eyebrow="Consultation packages"
          title="Guidance, priced"
          accent="with clarity"
          lead="Transparent fees, no hidden charges. Every package is available online or in person at our Alkapuri studio."
        />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <ServiceCard key={s.slug} s={s} delay={(i % 3) * 110} />
          ))}
          <Reveal delay={220} className="h-full">
            <div className="glass flex h-full flex-col items-center justify-center rounded-[1.75rem] border-dashed p-8 text-center">
              <span className="animate-floaty text-5xl text-cyan [text-shadow:0_0_30px_rgba(46,230,255,.9)]">✦</span>
              <p className="mt-5 font-display text-[1.7rem] font-semibold leading-tight text-white">
                Not sure which to choose?
              </p>
              <p className="mt-3 text-[0.95rem] text-mist/90">
                Message us your question and we will recommend the right session.
              </p>
              <a
                href={whatsappLink("Namaste, could you help me choose the right consultation?")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost mt-7"
              >
                <WhatsAppIcon className="h-5 w-5 text-[#25d366]" />
                Ask on WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
        <Reveal>
          <p className="mt-10 text-center">
            <Link
              href="/services"
              className="font-semibold text-cyan underline-offset-8 transition-colors hover:text-white hover:underline"
            >
              See everything included in each package →
            </Link>
          </p>
        </Reveal>
      </section>

      {/* ───────────── VASTU: the compass ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-28 md:py-36">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <VastuCompass directions={DIRECTIONS} />
          </Reveal>
          <div>
            <SectionHead
              eyebrow="Vastu Shastra"
              title="Where the cosmos"
              accent="meets your home"
              lead="The Vastu Purusha Mandala maps every space into 81 energy zones governed by the eight directions. Aligning rooms with these zones brings balance to how a space feels and functions."
            />
            <Reveal delay={150}>
              <ul className="mt-9 space-y-3.5">
                {[
                  "Entrances, kitchens, bedrooms and prayer rooms placed by direction",
                  "Practical corrections that rarely need demolition",
                  "Homes, shops, clinics, offices and factories",
                ].map((t) => (
                  <li key={t} className="flex gap-3 text-[1rem] leading-snug text-mist/95">
                    <span className="mt-0.5 text-cyan">✦</span>
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={250}>
              <Link href="/vastu-tips" className="btn btn-ghost mt-10">
                Read Vastu tips →
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── TESTIMONIALS ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-28 md:py-36">
        <SectionHead eyebrow="Trusted by families" title="Words from those" accent="we have guided" center />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.slice(0, 3).map((t, i) => (
            <TestimonialCard key={t.name} t={t} delay={i * 110} />
          ))}
        </div>
        <Reveal>
          <p className="mt-10 text-center">
            <Link
              href="/testimonials"
              className="font-semibold text-cyan underline-offset-8 transition-colors hover:text-white hover:underline"
            >
              Read more client stories →
            </Link>
          </p>
        </Reveal>
      </section>

      {/* ───────────── BOOKING: arriving at the core ───────────── */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-24">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <SectionHead
              eyebrow="Begin your journey"
              title="Book your"
              accent="consultation"
              lead="Share a few details and we will confirm your slot on WhatsApp. Online sessions are available from anywhere."
            />
            <Reveal delay={150}>
              <div className="glass rounded-[1.75rem] p-7">
                <p className="font-display text-xl font-semibold text-white">Consultation hours</p>
                <ul className="mt-4 space-y-3">
                  {SITE.hours.map((h) => (
                    <li
                      key={h.day}
                      className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-white/10 pb-3 last:border-0 last:pb-0"
                    >
                      <span className="font-semibold text-white">{h.day}</span>
                      <span className="text-right text-cyan">{h.time}</span>
                      <span className="w-full text-sm text-mist/80">{h.note}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm text-mist/90">
                  {SITE.address.full} ·{" "}
                  <a href={`tel:${SITE.phoneTel}`} className="font-semibold text-white hover:text-cyan">
                    {SITE.phoneDisplay}
                  </a>
                </p>
              </div>
            </Reveal>
            <Reveal delay={250}>
              <PaymentInfo compact />
            </Reveal>
          </div>
          <Reveal className="lg:col-span-7" delay={120}>
            <BookingForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
