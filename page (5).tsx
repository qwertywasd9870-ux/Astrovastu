import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import PaymentInfo from "@/components/PaymentInfo";
import { CtaBand, PageHero, SectionHead, ServiceCard } from "@/components/ui";
import { SERVICES, SITE, formatINR, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Astrology & Vastu Services and Pricing in Vadodara",
  description:
    "Consultation packages by Shree AstroVastu, Vadodara: Janam Kundli ₹1,100, Kundli Matching ₹1,500, Business Vastu ₹3,500, Astrology + Vastu Combo ₹5,100 and Yearly Membership ₹11,000. Online & in-person.",
  alternates: { canonical: "/services" },
};

const servicesLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: SERVICES.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Service",
      name: s.name,
      description: s.short,
      provider: { "@type": "LocalBusiness", name: SITE.name },
      areaServed: "Vadodara, Gujarat",
      offers: { "@type": "Offer", priceCurrency: "INR", price: s.price },
    },
  })),
};

export default function ServicesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesLd) }} />
      <PageHero
        eyebrow="Services & pricing"
        title="Consultation packages,"
        accent="made simple"
        lead="Clear scope, honest pricing and the choice of meeting online or in person at our Alkapuri studio in Vadodara."
      />

      <section className="mx-auto max-w-7xl px-6 pb-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <ServiceCard key={s.slug} s={s} delay={(i % 3) * 110} detailed />
          ))}
        </div>
      </section>

      {/* comparison table */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <SectionHead eyebrow="At a glance" title="Compare" accent="packages" center />
        <Reveal delay={100}>
          <div className="glass mt-12 overflow-hidden rounded-3xl">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[0.68rem] uppercase tracking-[0.2em] text-cyan/80">
                  <th className="px-6 py-4 font-semibold">Service</th>
                  <th className="hidden px-6 py-4 font-semibold sm:table-cell">Duration</th>
                  <th className="px-6 py-4 text-right font-semibold">Fee</th>
                </tr>
              </thead>
              <tbody>
                {SERVICES.map((s) => (
                  <tr key={s.slug} className="border-b border-white/5 last:border-0">
                    <td className="px-6 py-4 font-medium text-white">{s.name}</td>
                    <td className="hidden px-6 py-4 text-mist/65 sm:table-cell">{s.duration}</td>
                    <td className="px-6 py-4 text-right font-display text-xl text-white">{formatINR(s.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      {/* online vs offline */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <SectionHead
          eyebrow="Your choice"
          title="Online or"
          accent="in person"
          lead="Both formats receive the same depth of attention. Choose whichever suits you."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="glass h-full rounded-3xl p-8">
              <p className="font-display text-4xl text-cyan">◎</p>
              <h3 className="mt-4 font-display text-3xl text-white">Online consultation</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist/70">
                Video or phone call from anywhere in India or abroad. Share your birth details and floor plans on WhatsApp
                ahead of time. Available every day, including Sundays.
              </p>
              <p className="mt-5 text-xs uppercase tracking-[0.2em] text-lilac">Mon–Sat · 10–1 & 4–7 · Sunday by appointment</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="glass h-full rounded-3xl p-8">
              <p className="font-display text-4xl text-violet">⌂</p>
              <h3 className="mt-4 font-display text-3xl text-white">In-person at Alkapuri</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist/70">
                Meet at {SITE.address.full}. Bring your birth details and, for Vastu, a printed floor plan or photographs of
                the space.
              </p>
              <p className="mt-5 text-xs uppercase tracking-[0.2em] text-lilac">Mon–Sat · 10 AM–1 PM & 4 PM–7 PM</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-start gap-8 px-6 py-20 lg:grid-cols-2">
        <Reveal>
          <PaymentInfo />
        </Reveal>
        <Reveal delay={120}>
          <div className="glass rounded-3xl p-8">
            <p className="eyebrow !text-[0.62rem]">What to prepare</p>
            <h3 className="mt-3 font-display text-3xl text-white">Before your session</h3>
            <ul className="mt-6 space-y-4 text-sm leading-relaxed text-mist/75">
              <li className="flex gap-3"><span className="text-cyan">✦</span>Exact date, time and place of birth (for each person, if matching).</li>
              <li className="flex gap-3"><span className="text-cyan">✦</span>For Vastu: a floor plan with the north direction marked, or clear photographs.</li>
              <li className="flex gap-3"><span className="text-cyan">✦</span>A short list of the questions that matter most to you.</li>
              <li className="flex gap-3"><span className="text-cyan">✦</span>A quiet space and stable internet for online sessions.</li>
            </ul>
            <a href={whatsappLink("Namaste, I have a question about your consultation packages.")} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-8">
              Ask a question on WhatsApp
            </a>
          </div>
        </Reveal>
      </section>

      <CtaBand />
    </>
  );
}
