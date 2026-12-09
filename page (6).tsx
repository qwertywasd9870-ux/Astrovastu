import type { Metadata } from "next";
import Testimonials from "@/views/Testimonials";

export const metadata: Metadata = {
  title: "Client Reviews & Testimonials: Astrologer in Vadodara",
  description:
    "Read reviews from clients of Shree AstroVastu, Alkapuri, Vadodara: Janam Kundli, Kundli matching, home and business Vastu consultations with Priti Vyas.",
  alternates: { canonical: "/testimonials" },
};

export default function Page() {
  return <Testimonials />;
}
