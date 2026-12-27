import { supabase } from "./supabaseClient"

// on your own computer (npm run dev) a missing VITE_API_URL falls back to the local API,
// the same address as in .env.example. A production build never guesses an address.
const LOCAL_API_URL = "http://127.0.0.1:8000"
export const API_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? LOCAL_API_URL : "")

// asks Supabase for the current token (it gives a fresh one if the old one expired)
export const getToken = async () => {
  const { data } = await supabase.auth.getSession()
  return data.session ? data.session.access_token : null
}

// ---------- "the server is waking up" signal ----------
// a free host puts the server to sleep when nobody visits,
// so the first request after a break can take about a minute.
// if a request is still waiting after 4 seconds, we tell the page (WakingBanner shows a message).
export const SLOW_EVENT = "api-slow"
const SLOW_AFTER_MS = 4000
// these calls are slow on purpose (the AI is thinking), so they never count
const SLOW_ON_PURPOSE = ["/chat", "/suggest", "/cutout"]
let slowRequests = 0

const changeSlowRequests = (change) => {
  slowRequests += change
  window.dispatchEvent(new CustomEvent(SLOW_EVENT, { detail: slowRequests > 0 }))
}

// works like fetch, but adds the fresh token for you
// the path starts with "/" , for example authFetch("/getAll")
export const authFetch = async (path, options = {}) => {
  const token = await getToken()

  let counted = false
  let timer = null
  if (!SLOW_ON_PURPOSE.includes(path)) {
    timer = setTimeout(() => {
      counted = true
      changeSlowRequests(1)
    }, SLOW_AFTER_MS)
  }

  try {
    return await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
    })
  } finally {
    if (timer) clearTimeout(timer)
    if (counted) changeSlowRequests(-1)
  }
}