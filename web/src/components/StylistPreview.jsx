import { useState, useRef, useEffect } from "react"
import { TOPS, BOTTOMS, SHOES, PieceSvg } from "./demoPieces"
import { scrollBehavior } from "../lib/motion"

// The chat on the landing page that visitors can try without an account.
// The answers are ready-made samples (no server). Its styles (.lp-chat) are in Landing.css

const SAMPLE_PROMPTS = [
  "I have a date tonight and it is raining",
  "Something comfy for a work day",
  "A cute look for a birthday party",
]

const INITIAL_THREAD = [
  {
    id: "init-user",
    role: "user",
    text: "I have a date tonight and it is raining",
  },
  {
    id: "init-bot",
    role: "bot",
    text: "Have a wonderful rainy date night! Here is a cozy look for you.",
    title: "Cozy Rain Date",
    occasion: "date night",
    top: TOPS[0],
    bottom: BOTTOMS[1],
    shoes: SHOES[0],
    reason:
      "A warm top with a dark bottom keeps you cozy, and the shoes can handle a rainy walk.",
  },
]

const buildSampleReply = (prompt) => {
  const lower = prompt.toLowerCase()

  if (lower.includes("work") || lower.includes("office") || lower.includes("comfy")) {
    return {
      text: "Polished yet effortless for a full day on the move. Here is a look from the sample rack:",
      title: "Effortless Desk-to-Dinner",
      occasion: "work day",
      top: TOPS[1] || TOPS[0],
      bottom: BOTTOMS[1] || BOTTOMS[0],
      shoes: SHOES[1] || SHOES[0],
      reason:
        "Clean lines keep things put-together while easy-wearing pieces stay comfortable all day.",
    }
  }

  if (lower.includes("birthday") || lower.includes("party") || lower.includes("cute")) {
    return {
      text: "Main-character energy for a celebration! Try this combo from the sample rack:",
      title: "Birthday Sparkle",
      occasion: "party",
      top: TOPS[0],
      bottom: BOTTOMS[0],
      shoes: SHOES[0],
      reason:
        "A standout top balanced with a classic bottom and statement shoes makes photos pop.",
    }
  }

  return {
    text: "Love the plan! Here is a styled look built from the sample rack for that vibe:",
    title: "Curated Day Look",
    occasion: "everyday",
    top: TOPS[0],
    bottom: BOTTOMS[1] || BOTTOMS[0],
    shoes: SHOES[0],
    reason:
      "Balanced proportions and easy layering make this combination ready right out of the closet.",
  }
}

const StylistPreview = () => {
  const [thread, setThread] = useState(INITIAL_THREAD)
  const [draft, setDraft] = useState("")
  const [typing, setTyping] = useState(false)
  const [likedIds, setLikedIds] = useState({})
  const threadRef = useRef(null)
  const replyTimer = useRef(null)

  useEffect(() => {
    const el = threadRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: scrollBehavior() })
  }, [thread, typing])

  useEffect(() => {
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current)
    }
  }, [])

  const runPrompt = (rawText) => {
    const clean = rawText.trim()
    if (!clean || typing) return

    const userMsg = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: "user",
      text: clean,
    }

    setThread((prev) => [...prev, userMsg])
    setDraft("")
    setTyping(true)

    replyTimer.current = setTimeout(() => {
      const reply = buildSampleReply(clean)
      setThread((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "bot",
          ...reply,
        },
      ])
      setTyping(false)
    }, 550)
  }

  const handleChatSubmit = (event) => {
    event.preventDefault()
    runPrompt(draft)
  }

  const handleResetDemoChat = () => {
    if (replyTimer.current) clearTimeout(replyTimer.current)
    setTyping(false)
    setThread(INITIAL_THREAD)
    setLikedIds({})
    setDraft("")
  }

  return (
    <div className="lp-chat" aria-label="Interactive preview of the AI stylist chat">
      <div className="lp-chat-bar">
        <span className="lp-chat-title">
          <span className="lp-sparkle" aria-hidden="true">✦</span> Your Stylist
        </span>
        <div className="lp-chat-bar-right">
          <span className="lp-chat-tag">LIVE PREVIEW</span>
          {thread.length > INITIAL_THREAD.length && (
            <button
              type="button"
              className="lp-chat-reset"
              onClick={handleResetDemoChat}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="lp-chat-prompts">
        {SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="lp-chat-chip"
            onClick={() => runPrompt(prompt)}
            disabled={typing}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="lp-chat-body" ref={threadRef}>
        {thread.map((item) => {
          if (item.role === "user") {
            return (
              <div className="lp-chat-row is-user" key={item.id}>
                <p className="lp-chat-bubble lp-chat-user">{item.text}</p>
              </div>
            )
          }

          const isLiked = Boolean(likedIds[item.id])
          return (
            <div className="lp-chat-reply" key={item.id}>
              <p className="lp-chat-bubble lp-chat-bot">{item.text}</p>
              <span className="lp-chat-engine">✦ Styled by AI</span>

              <article className="lp-chat-look">
                <header className="lp-chat-look-head">
                  <h3 className="lp-chat-look-title">{item.title}</h3>
                  <span className="lp-chat-badge">{item.occasion}</span>
                </header>

                <div className="lp-chat-pair">
                  <div className="lp-chat-slot">
                    <PieceSvg piece={item.top} />
                  </div>
                  <div className="lp-chat-slot">
                    <PieceSvg piece={item.bottom} />
                  </div>
                  <div className="lp-chat-slot">
                    <PieceSvg piece={item.shoes} />
                  </div>
                </div>

                <p className="lp-chat-names">
                  {item.top?.name || "Statement Top"} +{" "}
                  {item.bottom?.name || "Tailored Bottom"} +{" "}
                  {item.shoes?.name || "Classic Shoes"}
                </p>
                <p className="lp-chat-reason">{item.reason}</p>
                <button
                  type="button"
                  className="lp-chat-save"
                  onClick={() =>
                    setLikedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                >
                  {isLiked ? "Liked in preview ♡" : "Save this look ♡"}
                </button>
              </article>
            </div>
          )
        })}

        {typing && (
          <div className="lp-chat-reply">
            <p className="lp-chat-bubble lp-chat-bot lp-chat-typing">
              Putting a look together...
            </p>
          </div>
        )}
      </div>

      <form className="lp-chat-form" onSubmit={handleChatSubmit}>
        <input
          type="text"
          className="lp-chat-input"
          placeholder="Try typing an occasion or weather..."
          maxLength={200}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={typing}
        />
        <button
          type="submit"
          className="lp-chat-send"
          disabled={typing || draft.trim() === ""}
          aria-label="Send message to preview stylist"
        >
          ➤
        </button>
      </form>
    </div>
  )
}

export default StylistPreview
