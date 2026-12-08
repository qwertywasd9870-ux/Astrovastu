import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import BookingForm from "@/components/BookingForm";
import PaymentInfo from "@/components/PaymentInfo";
import { PageHero } from "@/components/ui";
import { WhatsAppIcon } from "@/components/WhatsAppFloat";
import { SITE, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & Book Consultation: Alkapuri, Vadodara",
  description:
    "Contact Shree AstroVastu at 402, Vidhi Square, Alkapuri, Vadodara. Call or WhatsApp +91 90999 64630 to book an online or in-person astrology and Vastu consultation.",
  alternates: { canonical: "/contact" },
};

const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`;
const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`;

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact & booking"
        title="Let's begin your"
        accent="conversation"
        lead="Call, message on WhatsApp or fill out the booking form. We usually reply within a few hours during consultation times."
      />

      <section className="mx-auto max-w-7xl px-6 pb-12">
        <div className="grid gap-5 md:grid-cols-3">
          <Reveal>
            <a href={`tel:${SITE.phoneTel}`} className="glass glass-hover block h-full rounded-3xl p-7">
              <p className="text-[0.65rem] uppercase tracking-[0.25em] text-cyan/80">Call</p>
              <p className="mt-3 font-display text-3xl text-white">{SITE.phoneDisplay}</p>
              <p className="mt-2 text-sm text-mist/60">Tap to call during consultation hours.</p>
            </a>
          </Reveal>
          <Reveal delay={100}>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="glass glass-hover block h-full rounded-3xl p-7">
              <p className="flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.25em] text-[#25d366]">
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </p>
              <p className="mt-3 font-display text-3xl text-white">Chat with us</p>
              <p className="mt-2 text-sm text-mist/60">Fastest way to book, reschedule or ask a question.</p>
            </a>
          </Reveal>
          <Reveal delay={200}>
            <a href={mapLink} target="_blank" rel="noopener noreferrer" className="glass glass-hover block h-full rounded-3xl p-7">
              <p className="text-[0.65rem] uppercase tracking-[0.25em] text-lilac">Visit</p>
              <p className="mt-3 font-display text-3xl text-white">{SITE.address.line1}</p>
              <p className="mt-2 text-sm text-mist/60">
                {SITE.address.area}, {SITE.address.city}, {SITE.address.state}. Open in Maps →
              </p>
            </a>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Reveal>
              <div className="glass rounded-3xl p-7">
                <p className="eyebrow !text-[0.62rem]">Consultation hours</p>
                <ul className="mt-5 space-y-4">
                  {SITE.hours.map((h) => (
                    <li key={h.day} className="border-b border-white/10 pb-4 last:border-0 last:pb-0">
                      <p className="font-display text-2xl text-white">{h.day}</p>
                      <p className="text-cyan">{h.time}</p>
                      <p className="text-xs text-mist/55">{h.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <PaymentInfo />
            </Reveal>
          </div>
          <Reveal delay={100} className="lg:col-span-7">
            <BookingForm id="book" />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <Reveal>
          <div className="glass overflow-hidden rounded-[2rem] p-2">
            <iframe
              title="Shree AstroVastu location: Vidhi Square, Alkapuri, Vadodara"
              src={mapSrc}
              className="h-[420px] w-full rounded-[1.6rem] border-0 [filter:invert(92%)_hue-rotate(180deg)_saturate(0.9)_contrast(0.95)]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <p className="mt-4 text-center text-sm text-mist/60">
            {SITE.address.full} ·{" "}
            <a href={mapLink} target="_blank" rel="noopener noreferrer" className="text-cyan underline-offset-4 hover:underline">
              Get directions
            </a>
          </p>
        </Reveal>
      </section>
    </>
  );
}
