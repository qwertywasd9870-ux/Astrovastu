import Link from "next/link";
import Reveal from "@/components/Reveal";
import BookingForm from "@/components/BookingForm";
import PaymentInfo from "@/components/PaymentInfo";
import { SectionHead, ServiceCard, TestimonialCard } from "@/components/ui";
import { BENEFITS, DIRECTIONS, PROCESS, SERVICES, SITE, TESTIMONIALS, whatsappLink } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      {/* ───────────── HERO ───────────── */}
      <section className="relative flex min-h-screen items-center">
        <div className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32">
          <Reveal>
            <p className="eyebrow">Astrologer &amp; Vastu Expert · Alkapuri, Vadodara</p>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mt-7 font-display text-[clamp(3.6rem,10.5vw,9.5rem)] font-medium leading-[0.9] tracking-tight text-white">
              Design
              <br />
              Your <span className="text-gradient italic">Destiny</span>
            </h1>
          </Reveal>
          <Reveal delay={260}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-mist/80 md:text-xl">
              Vedic astrology and Vastu Shastra consultations with <strong className="font-semibold text-white">{SITE.owner}</strong>.
              Read your birth chart, harmonise your space and choose the right moment, in person or online.
            </p>
          </Reveal>
          <Reveal delay={380}>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact#book" className="btn btn-primary">
                Book Consultation
              </Link>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                WhatsApp {SITE.phoneDisplay}
              </a>
            </div>
          </Reveal>
          <Reveal delay={500}>
            <dl className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-7">
              {[
                [SITE.claims.families, "Families guided"],
                [SITE.claims.years, "Years of practice"],
                [<>{SITE.claims.rating}<span className="ml-1 text-2xl text-cyan">★</span></>, "Client rating"],
              ].map(([v, l]) => (
                <div key={l as string}>
                  <dt className="font-display text-4xl text-white md:text-5xl">{v}</dt>
                  <dd className="mt-1 text-[0.68rem] uppercase tracking-[0.2em] text-cyan/80">{l}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 lg:flex">
          <span className="text-[0.62rem] uppercase tracking-[0.4em] text-mist/50 [writing-mode:vertical-rl]">Scroll to travel</span>
          <span className="relative h-12 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-cyan to-violet [animation:scroll-cue_2s_ease-in-out_infinite]" />
          </span>
        </div>
      </section>

      {/* ───────────── BENEFITS (orrery flyby) ───────────── */}
      <section className="mx-auto flex min-h-[90vh] max-w-7xl items-center px-6 py-20">
        <div className="grid w-full gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHead
              eyebrow="Why consult"
              title="Nine planets."
              accent="One clear path."
              lead="The Navagraha shape the rhythm of your life: when to begin, when to wait, where to invest your energy. We translate that sky into decisions you can act on."
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2">
              {BENEFITS.map((b, i) => (
                <Reveal key={b.title} delay={i * 110}>
                  <div className="glass glass-hover h-full rounded-3xl p-7">
                    <span className="font-display text-4xl text-cyan">{b.glyph}</span>
                    <h3 className="mt-4 font-display text-2xl text-white">{b.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist/70">{b.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── PROCESS ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHead eyebrow="How it works" title="Three steps from" accent="question to clarity" center />
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {PROCESS.map((p, i) => (
            <Reveal key={p.step} delay={i * 130}>
              <div className="glass relative h-full overflow-hidden rounded-3xl p-8">
                <span className="text-gradient absolute -right-2 -top-4 font-display text-[7rem] font-semibold leading-none opacity-25">
                  {p.step}
                </span>
                <h3 className="relative mt-16 font-display text-3xl text-white">{p.title}</h3>
                <p className="relative mt-3 text-sm leading-relaxed text-mist/70">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── SERVICES (galaxy fly-through) ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-28">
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
            <div className="glass flex h-full flex-col justify-center rounded-3xl border-dashed p-8 text-center">
              <p className="font-display text-3xl text-white">Not sure which to choose?</p>
              <p className="mt-3 text-sm text-mist/70">Message us your question and we will recommend the right session.</p>
              <a href={whatsappLink("Namaste, could you help me choose the right consultation?")} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mx-auto mt-6">
                Ask on WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
        <Reveal>
          <p className="mt-8 text-center text-sm text-mist/60">
            <Link href="/services" className="text-cyan underline-offset-4 hover:underline">
              See everything included in each package →
            </Link>
          </p>
        </Reveal>
      </section>

      {/* ───────────── VASTU (mandala) ───────────── */}
      <section className="mx-auto flex min-h-[100vh] max-w-7xl items-center px-6 py-24">
        <div className="grid w-full gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionHead
              eyebrow="Vastu Shastra"
              title="Where the cosmos"
              accent="meets your home"
              lead="The Vastu Purusha Mandala maps every space into 81 energy zones governed by the eight directions. Aligning rooms with these zones brings balance to how a space feels and functions."
            />
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {DIRECTIONS.map((d, i) => (
                <Reveal key={d.dir} delay={(i % 2) * 80}>
                  <div className="glass rounded-2xl p-5">
                    <p className="flex items-baseline justify-between">
                      <span className="font-display text-xl text-white">{d.dir}</span>
                      <span className="text-[0.62rem] uppercase tracking-[0.2em] text-cyan/80">{d.ruler}</span>
                    </p>
                    <p className="mt-1.5 text-[0.82rem] leading-relaxed text-mist/65">{d.tip}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal>
              <Link href="/vastu-tips" className="btn btn-ghost mt-8">
                Read Vastu tips
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── TESTIMONIALS ───────────── */}
      <section className="mx-auto max-w-7xl px-6 py-28">
        <SectionHead eyebrow="Trusted by families" title="Words from those" accent="we have guided" center />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.slice(0, 3).map((t, i) => (
            <TestimonialCard key={t.name} t={t} delay={i * 110} />
          ))}
        </div>
        <Reveal>
          <p className="mt-8 text-center text-sm">
            <Link href="/testimonials" className="text-cyan underline-offset-4 hover:underline">
              Read more client stories →
            </Link>
          </p>
        </Reveal>
      </section>

      {/* ───────────── BOOKING ───────────── */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-24">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="Begin your journey"
              title="Book your"
              accent="consultation"
              lead="Share a few details and we will confirm your slot on WhatsApp. Online sessions are available from anywhere."
            />
            <Reveal delay={150}>
              <div className="glass mt-8 rounded-3xl p-6 text-sm text-mist/75">
                <p className="font-semibold text-white">Consultation hours</p>
                <ul className="mt-3 space-y-2">
                  {SITE.hours.map((h) => (
                    <li key={h.day} className="flex justify-between gap-4 border-b border-white/10 pb-2 last:border-0 last:pb-0">
                      <span>{h.day}</span>
                      <span className="text-right text-cyan">{h.time}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-mist/55">Sunday: online consultations only.</p>
              </div>
            </Reveal>
            <Reveal delay={250} className="mt-6">
              <PaymentInfo compact />
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={150}>
              <BookingForm id="book" />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
