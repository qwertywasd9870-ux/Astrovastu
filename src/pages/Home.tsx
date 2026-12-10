
import Link from "@/components/Link";
import Reveal from "@/components/Reveal";
import Chapter from "@/components/Chapter";
import BookingForm from "@/components/BookingForm";
import PaymentInfo from "@/components/PaymentInfo";
import VastuCompass from "@/components/VastuCompass";
import { Captions, ChapterLabel, Pinned, Telemetry } from "@/components/story";
import { scrollToTop } from "@/lib/scroll";
import { SectionHead, ServiceCard, TestimonialCard } from "@/components/ui";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { BENEFITS, DIRECTIONS, PROCESS, SERVICES, SITE, TESTIMONIALS, formatINR, whatsappLink, bookingLink } from "@/lib/site";

const big = "font-display font-semibold leading-[1.04] tracking-tight text-white text-[clamp(2.1rem,6.4vw,5.2rem)]";
const sub = "lead mt-5 max-w-2xl text-base leading-relaxed sm:text-lg md:text-xl";

/** small pill-row of specifics under a caption */
function Chips({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-2">
      {items.map((t) => (
        <li
          key={t}
          className="rounded-full border border-cyan/30 bg-cyan/[0.08] px-3.5 py-1.5 font-mono text-[0.64rem] font-medium uppercase tracking-[0.14em] text-white sm:text-[0.68rem]"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {

  return (
    <>
      {/* ═════════ 00 · HERO: the whole galaxy turns slowly beside the headline ═════════ */}
      <Chapter from={0} to={0.5} className="relative flex min-h-screen items-center">
        <div className="mx-auto w-full max-w-7xl px-5 pb-28 pt-28 sm:px-6 sm:pt-32">
          <div className="scrim relative max-w-3xl">
            <Reveal>
              <p className="eyebrow">Astrologer &amp; Vastu Expert · Alkapuri, Vadodara</p>
            </Reveal>
            <Reveal delay={120}>
              <h1 className="mt-7 font-display text-[clamp(3.3rem,10.5vw,9.5rem)] font-semibold leading-[0.9] tracking-tight text-white">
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
                <a href={bookingLink()} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <WhatsAppIcon className="h-5 w-5" />
                  Book Consultation
                  <span aria-hidden>→</span>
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
                      <span className="ml-1 text-xl leading-none text-cyan">★</span>
                    </>,
                    "Client rating",
                  ],
                ].map(([v, l]) => (
                  <div key={l as string} className="glass rounded-2xl px-3 py-4 sm:px-5">
                    <dt className="whitespace-nowrap font-display text-[clamp(1.1rem,5.4vw,1.75rem)] font-bold leading-none text-white sm:leading-tight sm:text-4xl">{v}</dt>
                    <dd className="mt-1.5 font-mono text-[0.58rem] font-medium uppercase tracking-[0.12em] text-cyan sm:text-[0.66rem] sm:tracking-[0.16em]">
                      {l}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-3 max-sm:hidden">
          <span className="font-mono text-[0.64rem] font-medium uppercase tracking-[0.38em] text-mist/85">
            Scroll to explore
          </span>
          <span className="relative h-12 w-px overflow-hidden bg-white/20">
            <span className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-cyan to-violet [animation:scroll-cue_2s_ease-in-out_infinite]" />
          </span>
        </div>
      </Chapter>

      {/* ═════════ 01 · The plane tilts toward a side view ═════════ */}
      <Chapter from={0.5} to={1.6} className="mx-auto max-w-7xl px-5 py-20 sm:px-6 md:py-40">
        <div className="max-w-2xl">
          <Reveal>
            <ChapterLabel n="01">Why consult</ChapterLabel>
          </Reveal>
          <Reveal delay={80}>
            <h2 className={`${big} mt-7`}>
              Nine planets.
              <br />
              <span className="text-gradient italic">One clear path.</span>
            </h2>
          </Reveal>
          <Reveal delay={160}>
            <p className="lead mt-7 max-w-xl text-lg leading-relaxed md:text-xl">
              The Navagraha shape the rhythm of your life: when to begin, when to wait, where to invest your energy. We
              translate that sky into decisions you can act on.
            </p>
          </Reveal>
        </div>
        <div className="mt-14 grid max-w-3xl gap-4 sm:grid-cols-2">
          {BENEFITS.map((b, i) => (
            <Reveal key={b.title} delay={i * 90} className="h-full">
              <div className="glass glass-strong glass-hover group relative h-full overflow-hidden rounded-3xl p-6">
                <span className="index-num absolute right-5 top-3 text-5xl">0{i + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan/40 bg-gradient-to-br from-cyan/20 to-violet/25 font-display text-2xl text-white shadow-[0_0_28px_-6px_rgba(46,230,255,0.7)]">
                  {b.glyph}
                </span>
                <h3 className="mt-5 font-display text-[1.3rem] font-semibold leading-tight text-white">{b.title}</h3>
                <p className="mt-2 text-[0.93rem] leading-relaxed text-mist/90">{b.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Chapter>

      {/* ═════════ 02 · Vedic astrology: your chart, read with care ═════════ */}
      <Chapter from={1.6} to={2.6}>
        <Pinned height={240} className="mx-auto w-full max-w-7xl px-5 sm:px-6">
          <div className="scrim relative w-full">
            <ChapterLabel n="02">Vedic astrology</ChapterLabel>
            <Captions
              className="mt-6 h-[25rem] max-w-4xl sm:mt-7 sm:h-[20rem] md:h-[21rem]"
              lines={[
                {
                  from: 1.45,
                  to: 1.84,
                  node: (
                    <>
                      <h2 className={big}>
                        Your birth chart, <span className="text-gradient italic">read with care.</span>
                      </h2>
                      <p className={sub}>
                        Janam Kundli: your Lagna, Moon sign and nine planets, house by house. We turn it into plain language: where your
                        strengths lie, where the pressure sits, and what to do about it.
                      </p>
                      <Chips items={["Lagna & Navamsa", "Career · Love · Health · Wealth", "45-minute sitting"]} />
                    </>
                  ),
                },
                {
                  from: 1.84,
                  to: 2.16,
                  node: (
                    <>
                      <h2 className={big}>
                        The dashas set <span className="text-gradient italic">the timing.</span>
                      </h2>
                      <p className={sub}>
                        Mahadasha and Antardasha show which planet is steering which years. Know when to push, when to wait, and when a
                        change of job, city or business is better made.
                      </p>
                      <Chips items={["Mahadasha / Antardasha", "Transit (Gochar) review", "Simple, doable remedies"]} />
                    </>
                  ),
                },
                {
                  from: 2.16,
                  to: 2.5,
                  node: (
                    <>
                      <h2 className={big}>
                        Kundli matching, <span className="text-gradient italic">without the fear.</span>
                      </h2>
                      <p className={sub}>
                        The 36-point Guna Milan, Manglik and Nadi review, and an honest read of emotional, family and financial
                        compatibility. A low score is context, never a verdict.
                      </p>
                      <Chips items={["Ashtakoot Guna Milan", "Manglik & Nadi dosha", "Balanced, honest advice"]} />
                    </>
                  ),
                },
                {
                  from: 2.5,
                  to: 2.88,
                  node: (
                    <>
                      <h2 className={big}>
                        Muhurat for every <span className="text-gradient italic">new beginning.</span>
                      </h2>
                      <p className={sub}>
                        Griha pravesh, a wedding, a shop opening or a vehicle purchase. The auspicious window is chosen from your own
                        chart and the panchang, not from a generic calendar.
                      </p>
                      <Chips items={["Griha Pravesh", "Marriage & engagement", "Business launch"]} />
                    </>
                  ),
                },
              ]}
            />
            <div className="mt-6">
              <Telemetry
                items={[
                  ["Janam Kundli", formatINR(SERVICES[0].price)],
                  ["Kundli Matching", formatINR(SERVICES[1].price)],
                  ["Each sitting", "45 minutes"],
                  ["Priti Vyas", "Astrologer & Vastu Expert"],
                ]}
              />
            </div>
          </div>
        </Pinned>
      </Chapter>

      {/* ═════════ 03 · Process: crossing the outer arm ═════════ */}
      <Chapter from={2.6} to={3.4} className="mx-auto max-w-7xl px-5 py-20 sm:px-6 md:py-36">
        <div className="scrim relative">
          <SectionHead
            eyebrow="How it works"
            title="Three steps from"
            accent="question to clarity"
            lead="No forms to fill twice and no waiting on callbacks. You send one message, we meet, and you leave knowing what to do next."
          />
        </div>
        <div className="relative mt-16 grid gap-5 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-cyan/0 via-cyan/70 to-violet/0 md:block" />
          {PROCESS.map((p, i) => (
            <Reveal key={p.step} delay={i * 130} className="h-full">
              <div className="glass glass-strong relative h-full rounded-[1.75rem] px-8 pb-9 pt-14">
                <span className="absolute left-1/2 top-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cyan/60 bg-[#06051f] font-mono text-lg font-semibold text-cyan shadow-[0_0_34px_-2px_rgba(46,230,255,0.85)]">
                  {p.step}
                </span>
                <h3 className="text-center font-display text-[1.55rem] font-semibold leading-tight text-white">{p.title}</h3>
                <p className="mt-2 text-center font-mono text-[0.64rem] uppercase tracking-[0.24em] text-cyan">{p.tag}</p>
                <p className="mt-4 text-center text-[0.95rem] leading-relaxed text-mist/90">{p.body}</p>
                <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                  {p.points.map((t) => (
                    <li key={t} className="flex gap-3 text-[0.9rem] leading-snug text-mist/95">
                      <span aria-hidden className="mt-0.5 text-cyan">✦</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Chapter>

      {/* ═════════ 04 · Services: inside the Nakshatra Nebula ═════════ */}
      <Chapter from={3.4} to={4.2} className="mx-auto max-w-7xl px-5 py-20 sm:px-6 md:py-36">
        <div className="scrim relative">
          <SectionHead
            eyebrow="Consultation packages"
            title="Guidance, priced"
            accent="with clarity"
            lead="Transparent fees, no hidden charges. Every package is available online or in person at our Alkapuri studio."
          />
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <ServiceCard key={s.slug} s={s} delay={(i % 3) * 110} />
          ))}
          <Reveal delay={220} className="h-full">
            <div className="glass glass-strong flex h-full flex-col items-center justify-center rounded-[1.75rem] border-dashed p-8 text-center">
              <span className="animate-floaty text-5xl text-cyan [text-shadow:0_0_30px_rgba(46,230,255,.9)]">✦</span>
              <p className="mt-5 font-display text-[1.7rem] font-semibold leading-tight text-white">Not sure which to choose?</p>
              <p className="mt-3 text-[0.95rem] text-mist/90">Message us your question and we will recommend the right session.</p>
              <a
                href={whatsappLink("Namaste Priti ji, could you help me choose the right consultation?")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary mt-7"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Book Consultation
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
      </Chapter>

      {/* ═════════ 05 · Online or in person ═════════ */}
      <Chapter from={4.2} to={4.8}>
        <Pinned height={260} className="mx-auto w-full max-w-7xl px-5 sm:px-6">
          <div className="scrim relative w-full">
            <ChapterLabel n="03">Online or in person</ChapterLabel>
            <Captions
              className="mt-6 h-[24rem] max-w-4xl sm:mt-7 sm:h-[19rem] md:h-[20rem]"
              lines={[
                {
                  from: 4.05,
                  to: 4.4,
                  node: (
                    <>
                      <h2 className={big}>
                        Visit us in <span className="text-gradient italic">Alkapuri, Vadodara.</span>
                      </h2>
                      <p className={sub}>
                        Our studio at {SITE.address.line1}, {SITE.address.area} has room to spread out charts and floor plans, and a quiet
                        corner for the conversation. Please book ahead so your hour is yours alone.
                      </p>
                      <Chips items={["Mon – Sat", "10 AM – 1 PM", "4 PM – 7 PM"]} />
                    </>
                  ),
                },
                {
                  from: 4.4,
                  to: 4.7,
                  node: (
                    <>
                      <h2 className={big}>
                        Or join <span className="text-gradient italic">online, from anywhere.</span>
                      </h2>
                      <p className={sub}>
                        Video or phone consultations for families across India and abroad. Share your birth details and floor plans on
                        WhatsApp beforehand, and we meet with everything already in front of us.
                      </p>
                      <Chips items={["Video or phone", "India & abroad", "Sundays: online only"]} />
                    </>
                  ),
                },
                {
                  from: 4.7,
                  to: 4.98,
                  node: (
                    <>
                      <h2 className={big}>
                        Booking is <span className="text-gradient italic">one message.</span>
                      </h2>
                      <p className={sub}>
                        Tap Book Consultation and a ready-written WhatsApp message opens. Send it, and we confirm your slot. Payment
                        is asked for only after the time is agreed.
                      </p>
                      <Chips items={["Confirmed on WhatsApp", "Pay after confirmation", "UPI · Google Pay"]} />
                    </>
                  ),
                },
              ]}
            />
            <div className="mt-6">
              <Telemetry
                items={[
                  ["Mon – Sat", "10–1 · 4–7"],
                  ["Sunday", "Online only"],
                  ["Studio", `${SITE.address.line1}, Alkapuri`],
                ]}
              />
            </div>
          </div>
        </Pinned>
      </Chapter>

      {/* ═════════ 06 · Vastu: the Ishanya pillars ═════════ */}
      <Chapter from={4.8} to={5.3} className="mx-auto max-w-7xl px-5 py-20 sm:px-6 md:py-36">
        <div className="glass glass-strong rounded-[2rem] p-6 md:p-12">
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
                <Link
                  href="/vastu-tips"
                  className="mt-9 inline-block font-semibold text-cyan underline-offset-8 transition-colors hover:text-white hover:underline"
                >
                  Read Vastu tips →
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </Chapter>

      {/* ═════════ 07 · Testimonials ═════════ */}
      <Chapter from={5.3} to={5.7} className="mx-auto max-w-7xl px-5 py-20 sm:px-6 md:py-36">
        <div className="scrim relative">
          <SectionHead eyebrow="Trusted by families" title="Words from those" accent="we have guided" center />
        </div>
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
      </Chapter>

      {/* ═════════ 08 · Arrival: the heart of the nebula ═════════ */}
      <Chapter from={5.7} to={6}>
        <Pinned height={170} className="mx-auto w-full max-w-7xl px-5 sm:px-6">
          <div className="scrim relative w-full max-w-2xl">
            <ChapterLabel n="04">Begin</ChapterLabel>
            <h2 className={`${big} mt-7`}>
              Bring the question. <span className="text-gradient italic">We&rsquo;ll read the sky.</span>
            </h2>
            <p className="lead mt-6 max-w-lg text-lg md:text-xl">
              Nine grahas, one chart, and Priti Vyas to read it with you. Choose a time and we will meet you there, in Alkapuri or online.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href={bookingLink()} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <WhatsAppIcon className="h-5 w-5" />
                  Book Consultation
                  <span aria-hidden>→</span>
                </a>
            </div>
          </div>
        </Pinned>
      </Chapter>

      {/* ═════════ 09 · Booking ═════════ */}
      <Chapter from={6} to={6} className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-6">
        <div id="book" className="grid scroll-mt-28 items-start gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <SectionHead
              eyebrow="Begin your journey"
              title="Book your"
              accent="consultation"
              lead="Answer a few quick questions and your WhatsApp message writes itself. Send it and we will confirm your slot. Online sessions are available from anywhere."
            />
            <Reveal delay={150}>
              <div className="glass glass-strong rounded-[1.75rem] p-7">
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
            <BookingForm id="book-form" />
          </Reveal>
        </div>
      </Chapter>

      {/* ═════════ 10 · Epilogue: we leave the nebula and look back; the stars ignite into Mahadeva ═════════ */}
      <Chapter from={6} to={8}>
        <Pinned height={380} className="mx-auto w-full max-w-7xl px-5 max-md:items-end max-md:pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6">
          <div className="scrim relative w-full">
            <ChapterLabel n="05">The return</ChapterLabel>
            <Captions
              className="mt-6 h-[9.75rem] max-w-3xl sm:mt-7 md:h-[17rem]"
              lines={[
                {
                  from: 5.9,
                  to: 6.85,
                  node: (
                    <>
                      <h2 className={big}>
                        Every journey <span className="text-gradient italic">leaves the nebula.</span>
                      </h2>
                      <p className={`${sub} max-md:hidden`}>
                        You arrive with a question. You leave with a chart, a plan and a calmer mind, and the whole sky a little clearer.
                      </p>
                    </>
                  ),
                },
                {
                  from: 6.85,
                  to: 7.78,
                  node: (
                    <>
                      <h2 className={big}>
                        The sky keeps a place <span className="text-gradient italic">for stillness.</span>
                      </h2>
                      <p className={`${sub} max-md:hidden`}>
                        Beyond the planets and the noise, the old sky holds one figure unmoving: Mahadeva, the great yogi, seated at the
                        centre of all motion.
                      </p>
                    </>
                  ),
                },
              ]}
            />
            <div className="mt-6 max-md:hidden">
              <Telemetry
                items={[
                  ["Constellation", "Mahadeva · the still point"],
                  ["Wheel", "Twelve rashis"],
                ]}
              />
            </div>
          </div>
        </Pinned>
      </Chapter>

      {/* ═════════ 11 · Finale: the whole sky, held still ═════════ */}
      <Chapter from={8} to={8} className="relative flex min-h-[110svh] items-end">
        {/* on phones the copy starts a full screen down: Mahadeva owns the centre of the screen until it climbs up to meet him */}
        <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-[72svh] sm:px-6 md:pb-24 md:pt-[52svh]">
          <div data-finale-copy className="scrim relative max-w-2xl">
            <Reveal>
              <p className="eyebrow">Shree AstroVastu · Alkapuri, Vadodara</p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="mt-6 font-display text-[clamp(2.8rem,8vw,6.6rem)] font-semibold leading-[0.95] tracking-tight text-white">
                Design Your <span className="text-gradient italic">Destiny.</span>
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="lead mt-6 max-w-xl text-lg leading-relaxed md:text-xl">
                The planets have already spoken. All that is left is to sit down and listen, together. Priti Vyas is here whenever you
                are ready, in person or online.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={bookingLink()} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <WhatsAppIcon className="h-5 w-5" />
                  Book Consultation
                  <span aria-hidden>→</span>
                </a>
              </div>
            </Reveal>
            <Reveal delay={400}>
              <button
                type="button"
                onClick={() => scrollToTop(false)}
                className="mt-10 inline-flex items-center gap-3 font-mono text-[0.7rem] font-medium uppercase tracking-[0.3em] text-mist/75 transition-colors hover:text-cyan"
              >
                <span aria-hidden className="text-base">↑</span>
                Begin the journey again
              </button>
            </Reveal>
          </div>
        </div>
      </Chapter>
    </>
  );
}
