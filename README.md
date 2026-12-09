# Shree AstroVastu — Design Your Destiny

Neon-galaxy website for Priti Vyas, Astrologer & Vastu Expert, Alkapuri, Vadodara.
React 19 + Vite + Tailwind 4 + three.js (react-three-fiber). Built to a single `dist/index.html`.

```
index.html              SEO tags, JSON-LD and the loading veil (on screen from the first byte)
src/
  main.tsx, App.tsx     entry + routes (hash router)
  index.css             design system (glass, neon, type)
  pages/                Home (scroll journey + finale), About, Services, VastuTips, Post,
                        Testimonials, Faq, Contact, NotFound
  components/           Navbar, Footer, WhatsAppFloat, BookingForm, PaymentInfo, VastuCompass,
                        Preloader, GalaxyBackground, NebulaFallback (no-WebGL only), JourneyHUD, ...
    three/              GalaxyCanvas (camera rig), particles, sky, nebula, comets, streaks, asteroids,
                        brightStars, Mahadeva + mahadevaShape (the finale constellation)
  lib/                  site (content, prices, contact), posts, journey (camera waypoints),
                        quality (device tiers), boot, routes (SEO), progress, scroll, nav, seo
```

`npm run dev` · `npm run build`. Append `?q=ultra|high|medium|low|static` to the hash URL to force a quality tier.
Claims in `lib/site.ts` (families, years, rating, testimonials) must be verified before publishing.
