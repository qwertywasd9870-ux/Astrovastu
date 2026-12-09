import { getPost } from "@/lib/posts";

/** Per-route <title> and meta description (the SEO copy for each page). */
const META: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Astrologer & Vastu Expert in Vadodara | Shree AstroVastu – Priti Vyas",
    description:
      "Shree AstroVastu by Priti Vyas: trusted Vedic astrologer and Vastu consultant in Alkapuri, Vadodara. Janam Kundli, Kundli matching, home & business Vastu. Online and in-person consultations.",
  },
  "/about": {
    title: "About Priti Vyas: Astrologer & Vastu Expert in Vadodara",
    description:
      "Meet Priti Vyas, Vedic astrologer and Vastu consultant at Shree AstroVastu, Alkapuri, Vadodara. Learn about her experience, expertise and her philosophy of practical, compassionate guidance.",
  },
  "/services": {
    title: "Astrology & Vastu Services and Pricing in Vadodara",
    description:
      "Consultation packages by Shree AstroVastu, Vadodara: Janam Kundli ₹1,100, Kundli Matching ₹1,500, Business Vastu ₹3,500, Astrology + Vastu Combo ₹5,100 and Yearly Membership ₹11,000. Online & in-person.",
  },
  "/vastu-tips": {
    title: "Vastu Tips & Astrology Articles for Vadodara Homes",
    description:
      "Practical Vastu Shastra tips and Vedic astrology guides from Priti Vyas: main entrance direction, kitchen Vastu, business Vastu, Janam Kundli and Kundli matching explained.",
  },
  "/testimonials": {
    title: "Client Reviews & Testimonials: Astrologer in Vadodara",
    description:
      "Read reviews from clients of Shree AstroVastu, Alkapuri, Vadodara: Janam Kundli, Kundli matching, home and business Vastu consultations with Priti Vyas.",
  },
  "/faq": {
    title: "FAQ: Astrology & Vastu Consultation Questions",
    description:
      "Answers to common questions about astrology and Vastu consultations at Shree AstroVastu, Vadodara: timings, online sessions, payment, booking and what to prepare.",
  },
  "/contact": {
    title: "Contact & Book Consultation: Alkapuri, Vadodara",
    description:
      "Contact Shree AstroVastu at 402, Vidhi Square, Alkapuri, Vadodara. Call or WhatsApp +91 90999 64630 to book an online or in-person astrology and Vastu consultation.",
  },
};

export function metaFor(path: string): { title: string; description: string } {
  if (META[path]) return META[path];
  const m = path.match(/^\/vastu-tips\/(.+)$/);
  if (m) {
    const post = getPost(m[1]);
    if (post) return { title: post.title, description: post.description };
  }
  return {
    title: "Page not found | Shree AstroVastu",
    description: META["/"].description,
  };
}
