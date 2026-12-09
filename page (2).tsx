import type { Metadata } from "next";
import Contact from "@/views/Contact";

export const metadata: Metadata = {
  title: "Contact & Book Consultation: Alkapuri, Vadodara",
  description:
    "Contact Shree AstroVastu at 402, Vidhi Square, Alkapuri, Vadodara. Call or WhatsApp +91 90999 64630 to book an online or in-person astrology and Vastu consultation.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return <Contact />;
}
