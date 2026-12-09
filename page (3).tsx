import type { Metadata } from "next";
import Faq from "@/views/Faq";

export const metadata: Metadata = {
  title: "FAQ: Astrology & Vastu Consultation Questions",
  description:
    "Answers to common questions about astrology and Vastu consultations at Shree AstroVastu, Vadodara: timings, online sessions, payment, booking and what to prepare.",
  alternates: { canonical: "/faq" },
};

export default function Page() {
  return <Faq />;
}
