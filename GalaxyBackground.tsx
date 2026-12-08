"use client";

import dynamic from "next/dynamic";

const GalaxyCanvas = dynamic(() => import("./GalaxyCanvas"), {
  ssr: false,
  loading: () => null,
});

/** Fixed, full-viewport cosmic backdrop. All pages scroll over it. */
export default function GalaxyBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-[#03020c]">
      <GalaxyCanvas />
      {/* readability vignette + colour grade */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(3,2,12,0.55)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#03020c]/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#03020c]/70 to-transparent" />
    </div>
  );
}
