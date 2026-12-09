import type { AnchorHTMLAttributes } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { scrollToId } from "@/lib/scroll";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string };

/** Internal link that understands `/path?query#anchor` with the hash router. */
export default function Link({ href, onClick, children, ...rest }: Props) {
  const { pathname } = useLocation();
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
    <RouterLink
      to={to}
      onClick={(e) => {
        onClick?.(e);
        if (hash) window.setTimeout(() => scrollToId(hash), target === pathname ? 0 : 450);
      }}
      {...rest}
    >
      {children}
    </RouterLink>
  );
}
