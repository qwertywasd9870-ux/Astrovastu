import type { Metadata } from "next";
import Services from "@/views/Services";

export const metadata: Metadata = {
  title: "Astrology & Vastu Services and Pricing in Vadodara",
  description:
    "Consultation packages by Shree AstroVastu, Vadodara: Janam Kundli ₹1,100, Kundli Matching ₹1,500, Business Vastu ₹3,500, Astrology + Vastu Combo ₹5,100 and Yearly Membership ₹11,000. Online & in-person.",
  alternates: { canonical: "/services" },
};

export default function Page() {
  return <Services />;
}
