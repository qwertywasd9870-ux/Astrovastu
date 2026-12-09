import type { Metadata } from "next";
import VastuTips from "@/views/VastuTips";

export const metadata: Metadata = {
  title: "Vastu Tips & Astrology Articles for Vadodara Homes",
  description:
    "Practical Vastu Shastra tips and Vedic astrology guides from Priti Vyas: main entrance direction, kitchen Vastu, business Vastu, Janam Kundli and Kundli matching explained.",
  alternates: { canonical: "/vastu-tips" },
};

export default function Page() {
  return <VastuTips />;
}
