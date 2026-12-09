import { useEffect } from "react";

type Seo = { title: string; description?: string };

/** Lightweight per-route <title> / meta description management. */
export function useSeo({ title, description }: Seo) {
  useEffect(() => {
    document.title = title.includes("Shree AstroVastu") ? title : `${title} | Shree AstroVastu, Vadodara`;
    if (description) {
      let m = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!m) {
        m = document.createElement("meta");
        m.name = "description";
        document.head.appendChild(m);
      }
      m.content = description;
    }
  }, [title, description]);
}
