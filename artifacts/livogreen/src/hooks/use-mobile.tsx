/**
 * hooks/use-mobile.tsx — Mobile Screen Detection Hook
 *
 * A custom React hook that returns `true` when the user's screen
 * is narrower than 768px (i.e. a phone or small tablet), and
 * `false` on larger screens like tablets and desktops.
 *
 * Used by components that need to adapt their layout for mobile,
 * for example showing a hamburger menu instead of full navigation.
 *
 * Usage:
 *   const isMobile = useIsMobile();
 */
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
