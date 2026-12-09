import { useLocation } from "react-router-dom";

/** Current route path (hash-router aware). */
export function usePathname() {
  return useLocation().pathname;
}
