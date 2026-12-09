
import Link from "@/components/Link";
import { NAV, SERVICES, SITE, bookingLink } from "@/lib/site";
import { LogoMark } from "./Navbar";

export default function Footer() {
  return (
    <footer className="relative z-10 mt-24 bg-gradient-to-b from-[#03020c]/40 via-[#03020c]/80 to-[#03020c]">
      <div className="divider-glow" />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <LogoMark size={44} />
            <div>
              <p className="font-display text-2xl font-bold tracking-tight text-white">
                Shree <span className="text-gradient">AstroVastu</span>
              </p>
              <p className="text-[0.62rem] uppercase tracking-[0.34em] text-cyan">{SITE.tagline}</p>
            </div>
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-mist/84">
            Vedic astrology and Vastu Shastra consultations by {SITE.owner}, helping families and businesses in
            Vadodara and beyond make decisions with clarity, calm and the right timing.
          </p>
          <a href={bookingLink()} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 !py-2.5 !text-[0.8rem]">
            Book Consultation
          </a>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.28em] text-cyan">Explore</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-mist/84 transition-colors hover:text-cyan">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.28em] text-cyan">Services</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <a href={bookingLink(s.name)} target="_blank" rel="noopener noreferrer" className="text-mist/84 transition-colors hover:text-cyan">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.28em] text-cyan">Visit & Call</h3>
          <address className="mt-5 space-y-3 text-sm not-italic text-mist/84">
            <p>
              {SITE.address.line1},<br />
              {SITE.address.area}, {SITE.address.city},<br />
              {SITE.address.state}
            </p>
            <p>
              <a href={`tel:${SITE.phoneTel}`} className="text-white transition-colors hover:text-cyan">
                {SITE.phoneDisplay}
              </a>
            </p>
            <p>
              Mon–Sat · 10 AM–1 PM & 4 PM–7 PM
              <br />
              Sunday · Online only
            </p>
          </address>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-xs text-mist/70 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Shree AstroVastu · {SITE.owner}. All rights reserved.</p>
          <p className="max-w-xl md:text-right">
            Astrology and Vastu are traditional guidance practices. Consultations offer insight and perspective, not
            guaranteed outcomes, and are not a substitute for medical, legal or financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
