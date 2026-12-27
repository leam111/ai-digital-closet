import { useState, useEffect } from "react"
import { SLOW_EVENT } from "../lib/api"
import "../styles/components/WakingBanner.css"

// a small message at the top when the server is slow to answer (it is probably waking up)
const WakingBanner = () => {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const onSlow = (event) => setSlow(Boolean(event.detail))
    window.addEventListener(SLOW_EVENT, onSlow)
    return () => window.removeEventListener(SLOW_EVENT, onSlow)
  }, [])

  if (!slow) return null

  return (
    <div className="waking-banner" role="status" aria-live="polite">
      <span className="waking-sparkle" aria-hidden="true">✦</span>
      Waking up the stylist... the first visit can take about a minute.
    </div>
  )
}

export default WakingBanner