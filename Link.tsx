"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { AnchorHTMLAttributes } from "react";
import { scrollToId } from "@/lib/scroll";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string };

/** Internal link that understands `/path?query#anchor` and glides to the anchor after navigating. */
export default function Link({ href, onClick, children, ...rest }: Props) {
  const pathname = usePathname();
  if (/^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }
  const [to, hash] = href.split("#");
  const target = to.split("?")[0];
  return (
    <NextLink
      href={to}
      scroll={!hash}
      onClick={(e) => {
        onClick?.(e);
        if (hash) window.setTimeout(() => scrollToId(hash), target === pathname ? 0 : 600);
      }}
      {...rest}
    >
      {children}
    </NextLink>
  );
}
