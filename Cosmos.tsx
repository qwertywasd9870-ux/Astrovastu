"use client";

import dynamic from "next/dynamic";

/** The cosmic backdrop is browser-only (WebGL + device detection), so it never renders on the server. */
const GalaxyBackground = dynamic(() => import("./GalaxyBackground"), { ssr: false, loading: () => null });

export default function Cosmos() {
  return <GalaxyBackground />;
}
