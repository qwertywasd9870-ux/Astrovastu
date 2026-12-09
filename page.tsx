import type { Metadata } from "next";
import About from "@/views/About";

export const metadata: Metadata = {
  title: "About Priti Vyas: Astrologer & Vastu Expert in Vadodara",
  description:
    "Meet Priti Vyas, Vedic astrologer and Vastu consultant at Shree AstroVastu, Alkapuri, Vadodara. Learn about her experience, expertise and her philosophy of practical, compassionate guidance.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <About />;
}
