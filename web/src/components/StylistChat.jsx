import { useState, useRef, useEffect } from "react"
import { Link } from "react-router-dom"
import "../styles/components/StylistChat.css"
import { authFetch } from "../lib/api"
import { scrollBehavior } from "../lib/motion"

// examples the user can click, so the chat is never empty
const IDEAS = [
  "Date tonight, it is raining",
  "Casual brunch with friends",
  "Office day, smart but comfy",
]

// the teaser is the small speech bubble above the launcher button
const TEASER_DELAY_MS = 3000
// a new name for the new message: people who closed the old one see this one once
const TEASER_KEY = "stylist-suggestion-dismissed"

// storage can fail (for example in a private window), so both helpers use try/catch
const wasTeaserDismissed = () => {
  try {
    return localStorage.getItem(TEASER_KEY) === "yes"
  } catch {
    return false
  }
}

const rememberTeaserDismissed = () => {
  try {
    localStorage.setItem(TEASER_KEY, "yes")
  } catch {
    // not saved: the teaser stays hidden until the next page load
  }
}

// true when the teaser would sit on top of a button, a link or a form field of the page
const coversPageControl = (teaser) => {
  const box = teaser.getBoundingClientRect()
  const controls = document.querySelectorAll("button, a, input, select, textarea, label")
  return Array.from(controls).some((control) => {
    if (control.closest(".sc-launcher")) return false
    // the links of the closed mobile menu still have a size, but nobody can see or press them
    if (control.closest(".atelier-mobile-drawer:not(.is-open)")) return false
    const other = control.getBoundingClientRect()
    return (
      other.width > 0 &&
      other.left < box.right &&
      other.right > box.left &&
      other.top < box.bottom &&
      other.bottom > box.top
    )
  })
}

// true while the visitor is writing in a field (the keyboard of a phone needs the space)
const isTyping = () =>
  Boolean(document.activeElement?.matches("input:not([type=checkbox]), textarea, select"))

const StylistChat = ({ session }) => {
  const [open, setOpen] = useState(false)
  // every bubble: { id, role: "user" | "stylist" | "error", text, ... }
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  // one entry per look, key is "messageId-index": { status: "saving" | "saved" | "error", message }
  const [saveState, setSaveState] = useState({})
  const nextId = useRef(1)
  const listRef = useRef(null)
  const launcherRef = useRef(null)
  const [teaserDismissed, setTeaserDismissed] = useState(wasTeaserDismissed)
  const [teaserReady, setTeaserReady] = useState(false)
  // starts as true, so the teaser never flashes over a button before the first check
  const [teaserBlocked, setTeaserBlocked] = useState(true)
  const teaserRef = useRef(null)
  const loggedIn = Boolean(session)
  const showTeaser = !open && teaserReady && !teaserDismissed

  // the chat only exists for logged-in users, so the 3 seconds start there
  useEffect(() => {
    if (!loggedIn || teaserDismissed) return
    const timer = setTimeout(() => setTeaserReady(true), TEASER_DELAY_MS)
    return () => {
      clearTimeout(timer)
      setTeaserReady(false)
    }
  }, [loggedIn, teaserDismissed])

  // check again when the page scrolls or changes size, or a field gets or loses the focus:
  // the teaser hides while it covers a control and while the visitor is typing
  useEffect(() => {
    if (!showTeaser) return
    let frame = null
    const check = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (teaserRef.current) setTeaserBlocked(isTyping() || coversPageControl(teaserRef.current))
      })
    }
    check()
    const observer = new ResizeObserver(check)
    observer.observe(document.body)
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    document.addEventListener("focusin", check)
    document.addEventListener("focusout", check)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
      document.removeEventListener("focusin", check)
      document.removeEventListener("focusout", check)
    }
  }, [showTeaser])

  // keep the chat scrolled: answers start at their top, everything else goes to the bottom
  useEffect(() => {
    const list = listRef.current
    if (!open || !list || messages.length === 0) return
    const last = messages[messages.length - 1]
    const element = document.getElementById(`chat-msg-${last.id}`)
    if (last.role === "stylist" && element) {
      list.scrollTo({ top: element.offsetTop - 8, behavior: scrollBehavior() })
    } else {
      list.scrollTo({ top: list.scrollHeight, behavior: scrollBehavior() })
    }
  }, [messages, loading, open])

  if (!session) return null

  const dismissTeaser = () => {
    setTeaserDismissed(true)
    rememberTeaserDismissed()
  }

  const openChat = () => {
    setOpen(true)
    dismissTeaser()
  }

  // a clicked teaser button disappears, so the keyboard focus moves to the launcher
  const handleTeaserClose = () => {
    dismissTeaser()
    launcherRef.current?.focus()
  }

  const handleTeaserOpen = () => {
    openChat()
    launcherRef.current?.focus()
  }

  const addMessage = (message) => {
    const id = nextId.current
    nextId.current += 1
    setMessages((prev) => [...prev, { ...message, id }])
  }

  const sendMessage = async (text) => {
    const message = text.trim()
    if (message === "" || loading) return

    addMessage({ role: "user", text: message })
    setInput("")
    setLoading(true)

    try {
            const response = await authFetch("/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      })
      const data = await response.json()
      if (!response.ok) {
        const problem = typeof data.detail === "string" ? data.detail : "something went wrong, please try again"
        addMessage({ role: "error", text: problem })
        return
      }
      addMessage({
        role: "stylist",
        text: data.intro,
        looks: data.looks,
        engine: data.engine,
        notice: data.notice,
        occasion: data.occasion,
      })
    } catch {
      addMessage({ role: "error", text: "could not reach the server, please try again" })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    sendMessage(input)
  }

  const handleSave = async (messageId, index, look, occasion) => {
    const key = `${messageId}-${index}`
    setSaveState((prev) => ({ ...prev, [key]: { status: "saving" } }))

    try {
      const response = await authFetch("/outfits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          top_id: look.top.id,
          bottom_id: look.bottom.id,
          shoes_id: look.shoes ? look.shoes.id : null,
          name: look.title,
          occasion: occasion,
        }),
      })

      if (response.status === 409) {
        setSaveState((prev) => ({
          ...prev,
          [key]: { status: "saved", message: "already in your looks ♡" },
        }))
        return
      }
      const data = await response.json()
      if (!response.ok) {
        const problem = typeof data.detail === "string" ? data.detail : "could not save, please try again"
        setSaveState((prev) => ({ ...prev, [key]: { status: "error", message: problem } }))
        return
      }
      setSaveState((prev) => ({ ...prev, [key]: { status: "saved", message: "saved to your looks ♡" } }))
    } catch {
      setSaveState((prev) => ({
        ...prev,
        [key]: { status: "error", message: "could not reach the server, please try again" },
      }))
    }
  }

  const handleReset = () => {
    setMessages([])
    setSaveState({})
    setInput("")
    setLoading(false)
    nextId.current = 1
  }

  return (
    <>
      {open && (
        <section className="sc-panel" aria-label="Stylist chat">
          <header className="sc-head">
            <span className="sc-head-title sc-head-brand">
              <img src="/icons/favicon.svg" alt="" className="sc-head-hanger" />
              Stylist
            </span>
            <div className="sc-head-actions">
              {messages.length > 0 && (
                <button
                  type="button"
                  className="sc-reset"
                  onClick={handleReset}
                  aria-label="Start a new chat"
                  title="New chat"
                >
                  New chat
                </button>
              )}
              <button
                type="button"
                className="sc-close"
                onClick={() => setOpen(false)}
                aria-label="Close the stylist chat"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="sc-list" ref={listRef}>
            {messages.length === 0 && !loading && (
              <div className="sc-empty">
                <p className="sc-empty-script">“What should I wear?”</p>
                <p>Tell me what you are up to, or try one of these:</p>
                <div className="sc-chips">
                  {IDEAS.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      className="sc-chip"
                      onClick={() => sendMessage(idea)}
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => {
              if (message.role === "user") {
                return (
                  <div className="sc-msg sc-msg-user" key={message.id} id={`chat-msg-${message.id}`}>
                    <p className="sc-bubble sc-bubble-user">{message.text}</p>
                  </div>
                )
              }

              if (message.role === "error") {
                const needsMorePieces = message.text.includes("at least one top and one bottom")
                return (
                  <div className="sc-msg sc-msg-stylist" key={message.id} id={`chat-msg-${message.id}`}>
                    <div className="sc-bubble sc-bubble-stylist">
                      <p className="sc-error">{message.text}</p>
                      {needsMorePieces && (
                        <p>
                          Add pieces in <Link to="/closet" onClick={() => setOpen(false)}>your closet</Link> and come back.
                        </p>
                      )}
                    </div>
                  </div>
                )
              }

              return (
                <div className="sc-msg sc-msg-stylist" key={message.id} id={`chat-msg-${message.id}`}>
                  <p className="sc-bubble sc-bubble-stylist">{message.text}</p>

                  <span className={message.engine === "ai" ? "sc-engine" : "sc-engine is-basic"}>
                    {message.engine === "ai" ? "✦ Styled by AI" : "Basic stylist"}
                  </span>
                  {message.notice && <p className="sc-notice">{message.notice}</p>}

                  {message.looks.map((look, index) => {
                    const state = saveState[`${message.id}-${index}`]
                    const names = [look.top.name, look.bottom.name, look.shoes && look.shoes.name]
                      .filter(Boolean)
                      .join(" + ")
                    return (
                      <article className="sc-look" key={index}>
                        <header className="sc-look-head">
                          <h3 className="sc-look-title">{look.title}</h3>
                          <span className="sc-look-badge">{message.occasion}</span>
                        </header>

                        <div className={look.shoes ? "sc-pair has-shoes" : "sc-pair"}>
                          <div className="sc-slot">
                            <img src={look.top.url} alt={look.top.name} />
                          </div>
                          <div className="sc-slot">
                            <img src={look.bottom.url} alt={look.bottom.name} />
                          </div>
                          {look.shoes && (
                            <div className="sc-slot">
                              <img src={look.shoes.url} alt={look.shoes.name} />
                            </div>
                          )}
                        </div>

                        <p className="sc-names">{names}</p>
                        <p className="sc-reason">{look.reason}</p>

                        <button
                          type="button"
                          className="sc-save"
                          onClick={() => handleSave(message.id, index, look, message.occasion)}
                          disabled={state && (state.status === "saving" || state.status === "saved")}
                        >
                          {!state && "Save this look ♡"}
                          {state && state.status === "saving" && "Saving..."}
                          {state && state.status === "saved" && "Saved ♡"}
                          {state && state.status === "error" && "Try saving again"}
                        </button>
                        {state && state.message && (
                          <p className={state.status === "error" ? "sc-note sc-note-error" : "sc-note"}>
                            {state.message}
                          </p>
                        )}
                      </article>
                    )
                  })}
                </div>
              )
            })}

            {loading && (
              <div className="sc-msg sc-msg-stylist">
                <div className="sc-bubble sc-bubble-stylist sc-dots" role="status" aria-label="The stylist is typing">
                  <span className="sc-dot" />
                  <span className="sc-dot" />
                  <span className="sc-dot" />
                </div>
              </div>
            )}
          </div>

          <form className="sc-form" onSubmit={handleSubmit}>
            <input
              className="sc-input"
              type="text"
              maxLength={300}
              placeholder="Tell me what you are up to..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="sc-send" type="submit" disabled={loading || input.trim() === ""}>
              ➤
            </button>
          </form>
        </section>
      )}

      {/* stylist launcher + teaser */}
      <div className="sc-launcher">
        {showTeaser && (
          <div ref={teaserRef} className={teaserBlocked ? "sc-teaser is-blocked" : "sc-teaser"}>
            <button type="button" className="sc-teaser-text" onClick={handleTeaserOpen}>
              Having trouble choosing? Tell me the occasion <span aria-hidden="true">✦</span>
            </button>
            <button
              type="button"
              className="sc-teaser-close"
              onClick={handleTeaserClose}
              aria-label="Close suggestion"
            >
              ✕
            </button>
          </div>
        )}

        <button
          ref={launcherRef}
          type="button"
          className={open ? "sc-fab is-open" : "sc-fab sc-fab-hanger"}
          onClick={() => (open ? setOpen(false) : openChat())}
          aria-label={open ? "Close the stylist chat" : "Open the stylist chat"}
        >
          {open ? (
            <span className="sc-fab-close">✕</span>
          ) : (
            <img src="/icons/favicon.svg" alt="" className="sc-hanger-img" />
          )}
        </button>
      </div>
    </>
  )
}

export default StylistChat