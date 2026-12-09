"use client";

import { SITE, whatsappLink } from "@/lib/site";

export default function PaymentInfo({ compact = false }: { compact?: boolean }) {
  const steps = [
    "Book your slot using the form or WhatsApp. We will confirm availability.",
    `Pay the service fee via UPI / Google Pay to ${SITE.payment.upiNumber} (name: ${SITE.payment.payeeName}).`,
    "Send the payment screenshot on WhatsApp with your name and booking details.",
    "Receive your confirmation and a video-call link (for online sessions).",
  ];
  return (
    <div className="glass rounded-3xl p-7 md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan/25 to-violet/25 text-lg text-cyan">
          ₹
        </span>
        <div>
          <p className="eyebrow !text-[0.62rem]">Payment</p>
          <h3 className="font-display text-2xl text-white">UPI & Google Pay instructions</h3>
        </div>
      </div>
      <ol className="mt-6 space-y-4">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-4 text-sm leading-relaxed text-mist/92">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-cyan/40 text-[0.7rem] font-semibold text-cyan">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-black/25 p-4">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.25em] text-lilac">UPI / GPay number</p>
          <p className="mt-1 font-display text-2xl tracking-wide text-white">{SITE.payment.upiNumber}</p>
        </div>
        {!compact && (
          <a
            href={whatsappLink("Namaste, I have made the payment for my consultation. Sharing the screenshot here.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost ml-auto !py-2.5 !text-[0.8rem]"
          >
            Share screenshot
          </a>
        )}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-mist/72">
        Always confirm the payee name before paying. We never ask for card details, OTPs or UPI PINs.
      </p>
    </div>
  );
}
