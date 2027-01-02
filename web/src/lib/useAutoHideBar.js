import { useEffect, useState } from "react"

const TOP_ZONE = 8 // closer to the top than this: full color
const HIDE_AFTER = 80 // the bar never hides before this point
const MIN_MOVE = 6 // smaller moves are ignored, so the bar never flickers

// The state of a sticky top bar:
//   "top"    = visible, full color
//   "hidden" = the visitor scrolls down, the bar is out of view
//   "faded"  = the visitor scrolls up, the bar is back but lighter
//
// barRef:   the ref of the bar
// keepOpen: true while the bar has to stay (for example its menu is open)
// resetKey: when this changes (for example the route), the bar starts again at "top"
export const useAutoHideBar = (barRef, { keepOpen = false, resetKey = "" } = {}) => {
  const [state, setState] = useState("top")
  const [lastKey, setLastKey] = useState(resetKey)

  // a new page: reset during the render, so the old state is never painted
  if (resetKey !== lastKey) {
    setLastKey(resetKey)
    setState("top")
  }

  useEffect(() => {
    const page = document.documentElement
    // iPhones report positions outside the page while it bounces at the top or the bottom
    const readY = () => {
      const max = Math.max(0, page.scrollHeight - window.innerHeight)
      return Math.min(Math.max(window.scrollY, 0), max)
    }

    let frame = null
    let lastY = readY()
    let lastHeight = page.scrollHeight

    // new content (loading, filters) can move the page without the visitor:
    // remember the new position, so it does not count as scrolling
    const observer = new ResizeObserver(() => {
      lastY = readY()
      lastHeight = page.scrollHeight
    })
    observer.observe(document.body)

    const update = () => {
      frame = null
      const y = readY()
      const heightChanged = page.scrollHeight !== lastHeight
      lastHeight = page.scrollHeight

      if (y < TOP_ZONE) {
        lastY = y
        setState("top")
        return
      }
      // the content changed right now (the observer runs later in the same frame), or an
      // edit / delete window is open: the bar stays as it is
      if (heightChanged || document.querySelector(".confirm-backdrop")) {
        lastY = y
        return
      }

      const move = y - lastY
      if (Math.abs(move) < MIN_MOVE) return
      lastY = y

      if (move < 0) {
        // a bar that never left (small moves near the top) keeps its full color
        setState((prev) => (prev === "top" && y <= HIDE_AFTER ? "top" : "faded"))
        return
      }
      // :focus-visible = keyboard focus. A link that was only clicked does not hold the bar
      const keepVisible =
        keepOpen ||
        barRef.current?.querySelector(":focus-visible") ||
        document.querySelector(".sc-panel")
      if (y > HIDE_AFTER && !keepVisible) setState("hidden")
    }

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update)
    }

    const showIfHidden = () => setState((prev) => (prev === "hidden" ? "faded" : prev))

    // a hidden bar cannot get the focus, so it comes back just before the focus can move into it:
    // Shift + Tab goes back up the page, and Tab with nothing focused can start at the bar
    const onKeyDown = (event) => {
      if (event.key !== "Tab") return
      const nothingFocused = !document.activeElement || document.activeElement === document.body
      if (event.shiftKey || nothingFocused) showIfHidden()
    }

    // the focus can also arrive while the bar is still sliding away
    const onFocusIn = (event) => {
      if (barRef.current?.contains(event.target)) showIfHidden()
    }

    // a finger has no hover: touching the bar gives it the full color until the next scroll
    const onPointerDown = (event) => {
      if (event.pointerType !== "mouse" && barRef.current?.contains(event.target)) setState("top")
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("pointerdown", onPointerDown, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [barRef, keepOpen, resetKey])

  return keepOpen ? "top" : state
}
