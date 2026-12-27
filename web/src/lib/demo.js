// Helpers for the shared demo account.
// These settings are PUBLIC (they end up in the website code), so only use
// them for the demo account, never for a real password or key.

const DEMO_USER_ID = import.meta.env.VITE_DEMO_USER_ID || ""

export const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || ""
export const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || ""

// true on the live demo site: new uploads are turned off for everyone
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true"

// true when the person who is logged in is the shared demo account
export const isDemoUser = (session) =>
  DEMO_USER_ID !== "" && session?.user?.id === DEMO_USER_ID

// the "Try the demo" button only shows when email and password are set
export const demoLoginAvailable = DEMO_EMAIL !== "" && DEMO_PASSWORD !== ""