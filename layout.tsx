import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Instrument_Serif, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Cosmos from "@/components/Cosmos";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import JourneyHUD from "@/components/JourneyHUD";
import { SITE } from "@/lib/site";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-grotesk",
  display: "swap",
});
const accent = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-jetbrains", display: "swap" });

const title = "Astrologer & Vastu Expert in Vadodara | Shree AstroVastu – Priti Vyas";
const description =
  "Shree AstroVastu by Priti Vyas: trusted Vedic astrologer and Vastu consultant in Alkapuri, Vadodara. Janam Kundli, Kundli matching, home & business Vastu. Online and in-person consultations.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s | Shree AstroVastu, Vadodara" },
  description,
  applicationName: SITE.name,
  keywords: [
    "astrologer in Vadodara",
    "Vastu consultant in Vadodara",
    "Vastu expert Vadodara",
    "Janam Kundli Vadodara",
    "Kundli matching Vadodara",
    "business Vastu Vadodara",
    "online astrology consultation",
    "Priti Vyas astrologer",
    "astrologer in Alkapuri",
  ],
  authors: [{ name: SITE.owner }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE.name,
    title,
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#03020c",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["ProfessionalService", "LocalBusiness"],
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  slogan: SITE.tagline,
  description,
  url: SITE.url,
  telephone: SITE.phoneTel,
  priceRange: "₹1,100 – ₹11,000",
  founder: { "@type": "Person", name: SITE.owner, jobTitle: SITE.role },
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.address.line1,
    addressLocality: `${SITE.address.area}, ${SITE.address.city}`,
    addressRegion: SITE.address.state,
    addressCountry: SITE.address.country,
  },
  areaServed: [{ "@type": "City", name: "Vadodara" }, { "@type": "State", name: "Gujarat" }, "Online worldwide"],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "13:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "16:00",
      closes: "19:00",
    },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Astrology & Vastu consultations",
    itemListElement: [
      ["Janam Kundli", 1100],
      ["Kundli Matching", 1500],
      ["Business Vastu", 3500],
      ["Astrology + Vastu Combo", 5100],
      ["Yearly Membership", 11000],
    ].map(([name, price]) => ({
      "@type": "Offer",
      priceCurrency: "INR",
      price,
      itemOffered: { "@type": "Service", name },
    })),
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${accent.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <SmoothScroll />
        <Cosmos />
        <JourneyHUD />
        <Navbar />
        <div className="relative z-10 flex min-h-screen flex-col">
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <WhatsAppFloat />
      </body>
    </html>
  );
}
