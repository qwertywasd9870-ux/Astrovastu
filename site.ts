// Central business data for Shree AstroVastu.
// NOTE: Items marked VERIFY come from the client brief and must be confirmed before publishing.

export const SITE = {
  name: "Shree AstroVastu",
  owner: "Priti Vyas",
  role: "Astrologer & Vastu Expert",
  tagline: "Design Your Destiny",
  url: "https://www.shreeastrovastu.in",
  phoneDisplay: "+91 90999 64630",
  phoneTel: "+919099964630",
  whatsappNumber: "919099964630",
  address: {
    line1: "402, Vidhi Square",
    area: "Alkapuri",
    city: "Vadodara",
    state: "Gujarat",
    country: "IN",
    full: "402, Vidhi Square, Alkapuri, Vadodara, Gujarat",
  },
  mapQuery: "Vidhi Square, Alkapuri, Vadodara, Gujarat",
  hours: [
    { day: "Monday – Saturday", time: "10 AM – 1 PM  ·  4 PM – 7 PM", note: "In-person & online" },
    { day: "Sunday", time: "By appointment", note: "Online consultations only" },
  ],
  // VERIFY: client-provided claims, confirm before publishing.
  claims: {
    families: "5,000+",
    years: "10+",
    rating: "4.9",
  },
  // VERIFY: confirm the registered UPI / Google Pay name and number with the client.
  payment: {
    upiNumber: "90999 64630",
    payeeName: "Priti Vyas",
  },
} as const;

export function whatsappLink(message?: string) {
  const text = message ?? "Namaste Priti ji, I would like to book a consultation with Shree AstroVastu.";
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/** every "book" action on the site goes straight to WhatsApp, optionally pre-filled for one service */
export function bookingLink(serviceName?: string) {
  return whatsappLink(
    serviceName
      ? `Namaste Priti ji, I would like to book a ${serviceName} consultation. Please share the available slots.`
      : undefined,
  );
}

export type Service = {
  slug: string;
  name: string;
  price: number;
  short: string;
  duration: string;
  glyph: string;
  popular?: boolean;
  includes: string[];
  bestFor: string;
};

export const SERVICES: Service[] = [
  {
    slug: "janam-kundli",
    name: "Janam Kundli",
    price: 1100,
    short: "Your birth chart, read with care: planets, houses, dashas and guidance.",
    duration: "45 min",
    glyph: "☉",
    includes: [
      "Detailed Lagna & Navamsa chart analysis",
      "Career, relationships, health & finance overview",
      "Current Mahadasha / Antardasha timing",
      "Simple, practical remedies",
    ],
    bestFor: "Anyone seeking clarity on life direction, timing and strengths.",
  },
  {
    slug: "kundli-matching",
    name: "Kundli Matching",
    price: 1500,
    short: "Guna Milan, Manglik review and deeper compatibility for marriage.",
    duration: "45 min",
    glyph: "♡",
    includes: [
      "Ashtakoot (36-point) Guna Milan",
      "Manglik & Nadi dosha review",
      "Emotional, family & financial compatibility",
      "Guidance on muhurat for the next steps",
    ],
    bestFor: "Families and couples considering marriage.",
  },
  {
    slug: "business-vastu",
    name: "Business Vastu",
    price: 3500,
    short: "Align your shop, office or factory layout with energy that supports growth.",
    duration: "90 min",
    glyph: "⌂",
    includes: [
      "Layout study (plan or site visit options)",
      "Entrance, cash-counter & seating direction advice",
      "Practical corrections, with minimal demolition",
      "Follow-up clarification call",
    ],
    bestFor: "Shops, offices, clinics and new commercial spaces.",
  },
  {
    slug: "astrology-vastu-combo",
    name: "Astrology + Vastu Combo",
    price: 5100,
    short: "A complete reading that joins your birth chart with your living space.",
    duration: "2 hrs",
    glyph: "✦",
    popular: true,
    includes: [
      "Full Janam Kundli reading",
      "Home or office Vastu analysis",
      "Personalised direction & colour guidance",
      "Gemstone and mantra suggestions where appropriate",
      "One follow-up session",
    ],
    bestFor: "Those who want one integrated plan for home, career and family.",
  },
  {
    slug: "yearly-membership",
    name: "Yearly Membership",
    price: 11000,
    short: "A year of ongoing guidance, auspicious dates and priority access.",
    duration: "12 months",
    glyph: "∞",
    includes: [
      "Unlimited short queries on WhatsApp",
      "Quarterly chart review & transit guidance",
      "Muhurat selection for key events",
      "Priority booking, in-person or online",
    ],
    bestFor: "Families and business owners who want a trusted guide all year.",
  },
];

export const BENEFITS = [
  {
    title: "Clarity in Career & Money",
    body: "Understand the planetary timing behind opportunities, delays and decisions, so you act when the stars favour you.",
    glyph: "☿",
  },
  {
    title: "Harmony at Home",
    body: "Vastu-aligned corrections for entrances, kitchens and bedrooms, practical and gentle on your existing space.",
    glyph: "⌂",
  },
  {
    title: "Thriving Business",
    body: "Layout and direction guidance for shops, offices and new ventures across Vadodara and Gujarat.",
    glyph: "♃",
  },
  {
    title: "Auspicious Timing",
    body: "Muhurat for griha pravesh, marriage, business launches and big purchases, chosen from your own chart.",
    glyph: "☽",
  },
];

export const PROCESS = [
  {
    step: "01",
    title: "Send one message",
    tag: "2 minutes",
    body: "Pick a service, a preferred day and time. The form writes your WhatsApp message for you, so there is nothing to type twice.",
    points: ["Tap Book Consultation", "Your details arrive pre-filled", "Slot confirmed on WhatsApp"],
  },
  {
    step: "02",
    title: "Sit down together",
    tag: "45 min – 2 hrs",
    body: "Meet at our Alkapuri studio or join by video or phone from anywhere. Bring your birth details, or a floor plan with north marked for Vastu.",
    points: ["Chart or floor plan read live", "Your questions come first", "Plain language, no jargon"],
  },
  {
    step: "03",
    title: "Leave with a plan",
    tag: "Start the same day",
    body: "You walk away with clear insights, the right timing for your next move, and simple remedies that rarely need any demolition.",
    points: ["Practical, doable remedies", "Auspicious dates when needed", "Follow-up available"],
  },
];

export const DIRECTIONS = [
  { dir: "North-East", ruler: "Ishanya", tip: "Keep it light, clean and open. Ideal for the prayer room and water." },
  { dir: "East", ruler: "Indra", tip: "Welcome the morning sun. Good for main entrances and living areas." },
  { dir: "South-East", ruler: "Agni", tip: "The domain of fire. Best place for the kitchen." },
  { dir: "South", ruler: "Yama", tip: "Stable and grounding. Suited to heavier furniture and rest." },
  { dir: "South-West", ruler: "Nirruti", tip: "The master bedroom's home. Keep it heavy and calm." },
  { dir: "West", ruler: "Varuna", tip: "Supports study, dining and gains." },
  { dir: "North-West", ruler: "Vayu", tip: "Movement and change. Works for guest rooms and garages." },
  { dir: "North", ruler: "Kubera", tip: "The direction of wealth. Keep it uncluttered." },
];

export type Testimonial = {
  name: string;
  place: string;
  service: string;
  quote: string;
  rating: number;
};

// VERIFY: replace with real, consented client reviews before publishing.
export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Neha S.",
    place: "Alkapuri, Vadodara",
    service: "Astrology + Vastu Combo",
    quote:
      "Priti ji explained my chart in a way that finally made sense. The small Vastu changes at home felt surprisingly calming, and her timing guidance helped me plan a career move with confidence.",
    rating: 5,
  },
  {
    name: "Rajesh P.",
    place: "Makarpura, Vadodara",
    service: "Business Vastu",
    quote:
      "She reviewed our new showroom layout and suggested practical corrections without any heavy construction. Honest, patient and very down-to-earth.",
    rating: 5,
  },
  {
    name: "Hetal & Jay M.",
    place: "Gotri, Vadodara",
    service: "Kundli Matching",
    quote:
      "Our families wanted a careful matching and she was thorough and balanced. She explained the doshas without creating fear, which we deeply appreciated.",
    rating: 5,
  },
  {
    name: "Amit K.",
    place: "Dubai (Online)",
    service: "Janam Kundli",
    quote:
      "I booked an online session from abroad. The call was well organised, the reading was detailed and I received clear written notes afterwards.",
    rating: 5,
  },
  {
    name: "Sonal D.",
    place: "Manjalpur, Vadodara",
    service: "Yearly Membership",
    quote:
      "Having a trusted person to ask about muhurat and everyday decisions has been a blessing for our family. Quick responses on WhatsApp too.",
    rating: 5,
  },
  {
    name: "Kiran T.",
    place: "Akota, Vadodara",
    service: "Business Vastu",
    quote:
      "Clear, no-nonsense advice for our clinic. We rearranged the reception and seating, and the space simply feels better to work in.",
    rating: 4,
  },
];

export const FAQS = [
  {
    q: "Do you offer online as well as in-person consultations?",
    a: "Yes. In-person consultations are held at 402, Vidhi Square, Alkapuri, Vadodara. Online consultations are available by video or phone call from anywhere in India or abroad, and on Sundays we are available online only.",
  },
  {
    q: "What are your consultation timings?",
    a: "Monday to Saturday, 10 AM – 1 PM and 4 PM – 7 PM. Sundays are reserved for online consultations by appointment.",
  },
  {
    q: "What details do I need for a Janam Kundli reading?",
    a: "Your exact date of birth, time of birth and place of birth. If the exact time is uncertain, share what you know and Priti ji will advise on how to proceed.",
  },
  {
    q: "How does Vastu consultation work for a home or shop?",
    a: "You share the floor plan (or we arrange a site visit for suitable locations). The layout is studied against directions, entrances and zones, and you receive practical corrections, most of which do not need any construction.",
  },
  {
    q: "Do I need to break walls or rebuild for Vastu?",
    a: "Rarely. The guidance focuses first on rearranging, re-purposing and simple remedies. Structural changes are only suggested when they are truly worthwhile.",
  },
  {
    q: "How do I pay?",
    a: "Payment is made by UPI or Google Pay once your slot is confirmed. Payment details are shared on WhatsApp and on the booking confirmation. Please share the screenshot to confirm your booking.",
  },
  {
    q: "Can I reschedule my appointment?",
    a: "Yes. Message us on WhatsApp at least 24 hours before your slot and we will move it to the next convenient time.",
  },
  {
    q: "Are astrology and Vastu guarantees of results?",
    a: "No. Astrology and Vastu are traditional guidance systems. Our readings aim to give you clarity, perspective and practical steps, not guaranteed outcomes or a substitute for medical, legal or financial advice.",
  },
  {
    q: "What does the Yearly Membership include?",
    a: "A year of priority access: WhatsApp queries, quarterly chart reviews, muhurat selection for key events and priority booking for in-person or online sessions.",
  },
];

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/vastu-tips", label: "Vastu Tips" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/faq", label: "FAQ" },
];

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");
