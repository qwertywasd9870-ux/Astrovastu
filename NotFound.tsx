"use client";

import Link from "@/components/Link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow justify-center">Page not found</p>
      <h1 className="mt-6 font-display font-semibold text-[clamp(4rem,12vw,9rem)] leading-none text-gradient">404</h1>
      <p className="mt-4 max-w-md text-mist/88">This star has not been charted. Let us guide you back to familiar skies.</p>
      <Link href="/" className="btn btn-primary mt-8">
        Return home
      </Link>
    </section>
  );
}
