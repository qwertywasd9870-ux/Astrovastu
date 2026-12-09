import { useLocation } from "react-router-dom";

/** Current route path. */
export function usePathname() {
  return useLocation().pathname || "/";
}
