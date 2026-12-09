"use client";

import { SITE, whatsappLink } from "@/lib/site";

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden>
      <path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.56 4.2 1.62 6.03L4 28l7.1-1.86a12 12 0 0 0 4.94 1.06h.01C22.7 27.2 28 21.8 28 15.16 28 8.4 22.68 3 16.04 3Zm0 21.98h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-4.21 1.1 1.12-4.1-.24-.38a9.9 9.9 0 0 1-1.52-5.27c0-5.5 4.47-9.97 9.97-9.97 5.33 0 9.97 4.04 9.97 9.97 0 5.5-4.5 9.97-9.98 9.97Zm5.47-7.46c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export default function WhatsAppFloat() {
  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 flex flex-col items-end gap-3 md:bottom-5 md:right-5">
      <a
        href={`tel:${SITE.phoneTel}`}
        aria-label={`Call ${SITE.phoneDisplay}`}
        className="glass flex h-12 w-12 items-center justify-center rounded-full text-cyan transition-transform hover:scale-110 md:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
      </a>
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Shree AstroVastu on WhatsApp"
        className="group relative flex h-[3.4rem] items-center gap-2 rounded-full bg-gradient-to-br from-[#25d366] to-[#128c7e] pl-4 pr-4 text-white shadow-[0_10px_40px_-8px_rgba(37,211,102,0.65)] transition-transform hover:scale-105 md:pr-5"
      >
        <span className="absolute inset-0 -z-10 rounded-full bg-[#25d366]/50 [animation:pulse-ring_2.4s_ease-out_infinite]" />
        <WhatsAppIcon className="h-7 w-7" />
        <span className="hidden text-sm font-semibold tracking-wide md:inline">WhatsApp us</span>
      </a>
    </div>
  );
}
