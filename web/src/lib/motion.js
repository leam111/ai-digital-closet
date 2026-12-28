// true when the visitor asked their device for less movement
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

// use it as the "behavior" of scrollTo / scrollIntoView
export const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth")
