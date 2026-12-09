import Reveal from "@/components/Reveal";
import { useSeo } from "@/lib/seo";
import { CtaBand, PageHero } from "@/components/ui";
import { FAQS, whatsappLink } from "@/lib/site";

const metadata = {
  title: "FAQ: Astrology & Vastu Consultation Questions",
  description:
    "Answers to common questions about astrology and Vastu consultations at Shree AstroVastu, Vadodara: timings, online sessions, payment, booking and what to prepare.",
  alternates: { canonical: "/faq" },
};

const ld = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function FaqPage() {
  useSeo(metadata);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero
        eyebrow="FAQ"
        title="Questions,"
        accent="answered"
        lead="Everything you may want to know before booking your first consultation."
      />
      <section className="mx-auto max-w-3xl px-6 pb-12">
        <div className="space-y-4">
          {FAQS.map((f, i) => (
            <Reveal key={f.q} delay={(i % 4) * 60}>
              <details className="faq glass rounded-2xl p-1 transition-colors">
                <summary className="flex items-center justify-between gap-4 rounded-2xl px-5 py-4 md:px-6 md:py-5">
                  <h2 className="text-left font-display text-xl text-white md:text-2xl">{f.q}</h2>
                  <span className="faq-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-xl leading-none text-cyan transition-all duration-300">
                    +
                  </span>
                </summary>
                <p className="px-5 pb-5 text-[0.95rem] leading-relaxed text-mist/90 md:px-6">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="mt-10 text-center text-sm text-mist/80">
            Still have a question?{" "}
            <a href={whatsappLink("Namaste, I have a question before booking.")} target="_blank" rel="noopener noreferrer" className="text-cyan underline-offset-4 hover:underline">
              Message us on WhatsApp
            </a>
            .
          </p>
        </Reveal>
      </section>
      <CtaBand />
    </>
  );
}
