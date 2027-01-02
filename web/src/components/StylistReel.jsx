import { useEffect, useReducer, useRef, useState } from "react"
import "../styles/components/StylistReel.css"
import { TOPS, BOTTOMS, SHOES, PieceSvg } from "./demoPieces"
import { prefersReducedMotion } from "../lib/motion"

// The little "advert" on the landing page: a chat that types by itself.
// (It is called "reel" and not "ad", because ad blockers hide things called "ad".)

const SCENES = [
  {
    prompt: "I have a girls night out but it's raining",
    reply: "Rain can't cancel this one. Boots on!",
    title: "Puddle-Proof Party",
    occasion: "party",
    reason: "Tall boots laugh at puddles, and the fluffy collar keeps you warm.",
    pieces: [TOPS[5], BOTTOMS[0], SHOES[0]],
  },
  {
    prompt: "Casual day outfit",
    reply: "Easy does it. Here is a soft one.",
    title: "Slow Sunday",
    occasion: "casual",
    reason: "A cream knit and relaxed jeans feel like a day off.",
    pieces: [TOPS[1], BOTTOMS[1], SHOES[3]],
  },
  {
    prompt: "First date tonight, I want to feel cute",
    reply: "Butterflies approved. Try this!",
    title: "First Hello",
    occasion: "date night",
    reason: "Satin for a little shine, ruffles for a little flirt.",
    pieces: [TOPS[0], BOTTOMS[5], SHOES[1]],
  },
]

// one scene = type the prompt, press send, typing dots, the look, then a visitor saves the look.
// About 8 to 10 seconds
const SEND_MS = 350
const DOTS_MS = 900
// the look pops in (0.63s), then a short pause
const LOOK_MS = 1350
// the pointer appears and glides to the save button (0.7s), then a tiny rest
const POINT_MS = 800
const PRESS_MS = 260
// the toast slides up (0.3s) and stays 1.6s
const SAVED_MS = 1900
// toast and pointer fade out (0.3s), then a moment to see the saved look
const DONE_MS = 900

const FIRST = { scene: 0, phase: "typing", typed: 0 }
// one finished scene, for visitors who asked their device for less movement
const FINISHED = { scene: 0, phase: "look", typed: 0 }

// how long the current picture stays before the next one
const waitTime = ({ scene, phase, typed }) => {
  if (phase === "send") return SEND_MS
  if (phase === "dots") return DOTS_MS
  if (phase === "look") return LOOK_MS
  if (phase === "point") return POINT_MS
  if (phase === "press") return PRESS_MS
  if (phase === "saved") return SAVED_MS
  if (phase === "done") return DONE_MS
  if (typed === 0) return 500
  // after the last letter a tiny pause; between letters not always the same time, like a person
  return typed === SCENES[scene].prompt.length ? 250 : 32 + ((typed * 7) % 5) * 10
}

const nextFrame = (frame) => {
  const { scene, phase, typed } = frame
  if (phase === "send") return { ...frame, phase: "dots" }
  if (phase === "dots") return { ...frame, phase: "look" }
  if (phase === "look") return { ...frame, phase: "point" }
  if (phase === "point") return { ...frame, phase: "press" }
  if (phase === "press") return { ...frame, phase: "saved" }
  if (phase === "saved") return { ...frame, phase: "done" }
  if (phase === "done") return { ...FIRST, scene: (scene + 1) % SCENES.length }
  if (typed < SCENES[scene].prompt.length) return { ...frame, typed: typed + 1 }
  return { ...frame, phase: "send" }
}

const KEY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["shift", "z", "x", "c", "v", "b", "n", "m", "back"],
  ["123", ",", "space", "'", "send"],
]
const KEY_LABELS = { shift: "⇧", back: "⌫", space: "", send: "➤" }

// pressed = the keys that go down now. press changes with every letter: a new "key" makes
// React build the element again, so the short press animation starts again (also for "tt")
const Keyboard = ({ pressed, press }) => (
  <div className="reel-keyboard">
    {KEY_ROWS.map((row) => (
      <div className="reel-key-row" key={row[0]}>
        {row.map((name) => {
          const down = pressed.includes(name)
          return (
            <span
              key={down ? `${name}-${press}` : name}
              className={`reel-key${name.length > 1 ? ` is-${name === "123" ? "numbers" : name}` : ""}${down ? " is-down" : ""}`}
            >
              <span>{KEY_LABELS[name] ?? name}</span>
            </span>
          )
        })}
      </div>
    ))}
  </div>
)

const keysFor = ({ phase, typed }, prompt) => {
  if (phase === "send") return ["send"]
  if (phase !== "typing" || typed === 0) return []
  const letter = prompt[typed - 1]
  if (letter === " ") return ["space"]
  const key = letter.toLowerCase()
  return key === letter ? [key] : ["shift", key]
}

// the visitor's hand: an arrow, or a soft ring on touch devices (the CSS shows one of the two)
const Pointer = ({ phase }) => (
  <span className={`reel-pointer is-${phase}`}>
    <svg className="reel-arrow" width="22" height="26" viewBox="0 0 22 26">
      <path d="M2 2 19 15.5 11.2 16.6 6.8 23.5Z" />
    </svg>
    <span className="reel-tap" />
  </span>
)

const StylistReel = () => {
  const [calm] = useState(prefersReducedMotion)
  const [frame, advance] = useReducer(nextFrame, calm ? FINISHED : FIRST)
  const [playing, setPlaying] = useState(!calm)
  const [onScreen, setOnScreen] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => !document.hidden)
  const phoneRef = useRef(null)
  const running = playing && onScreen && tabVisible

  useEffect(() => {
    const observer = new IntersectionObserver(
      // a fast scroll away and back gives two entries at once: only the newest one counts
      (entries) => setOnScreen(entries.at(-1).isIntersecting),
      { threshold: 0.2 }
    )
    observer.observe(phoneRef.current)
    const onVisibility = () => setTabVisible(!document.hidden)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  // the only timer: one step at a time. Pausing, leaving the screen and unmounting all clear it
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(advance, waitTime(frame))
    return () => clearTimeout(timer)
  }, [running, frame])

  // get the pictures while the first message is being typed, so no look pops in empty
  useEffect(() => {
    if (!onScreen) return
    SCENES.flatMap((scene) => scene.pieces).forEach((piece) => {
      if (piece) new Image().src = piece.src
    })
  }, [onScreen])

  const scene = SCENES[frame.scene]
  const saved = frame.phase === "saved" || frame.phase === "done"
  const pointing = frame.phase === "point" || frame.phase === "press" || saved
  const answered = frame.phase === "look" || pointing
  const sent = frame.phase === "dots" || answered
  const draft = sent ? "" : scene.prompt.slice(0, frame.typed)

  return (
    <div className="reel">
      <p className="reel-description">
        Example of a chat with the AI stylist. Someone types “{SCENES[0].prompt}” and the
        stylist answers with an outfit from the closet: a top, a bottom and shoes, with a
        short reason. Then the look gets saved with the “Save this look” button. Two more examples follow: “{SCENES[1].prompt}” and “{SCENES[2].prompt}”.
      </p>

      <div
        ref={phoneRef}
        className={running ? "reel-phone" : "reel-phone is-paused"}
        aria-hidden="true"
      >
        <div className="reel-bar">
          <span className="reel-bar-title">
            <span className="reel-gold">✦</span> Your Stylist
          </span>
          <span className="reel-bar-status">ONLINE</span>
        </div>

        {/* the whole scene has its final place from the start and is only hidden,
            so nothing moves around when a new message appears */}
        <div className="reel-thread" key={frame.scene}>
          <p className={sent ? "reel-hello is-gone" : "reel-hello"}>
            <span className="reel-gold">✦</span>
            What are you dressing for?
          </p>

          <p className={`reel-bubble is-user ${sent ? "reel-pop" : "is-waiting"}`}>{scene.prompt}</p>

          <div className="reel-answer">
            <p className={`reel-bubble is-stylist ${answered ? "reel-pop" : "is-waiting"}`}>
              {scene.reply}
            </p>
            {frame.phase === "dots" && (
              <div className="reel-bubble is-stylist reel-dots">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>

          <div className={answered ? "reel-look" : "reel-look is-waiting"}>
            <div className="reel-look-head">
              <span className="reel-look-title">{scene.title}</span>
              <span className="reel-badge">{scene.occasion}</span>
            </div>
            <div className="reel-pieces">
              {scene.pieces.map((piece, index) => (
                <div className="reel-slot" key={piece?.id ?? index}>
                  <PieceSvg piece={piece} />
                </div>
              ))}
            </div>
            <p className="reel-reason">{scene.reason}</p>
            <span className="reel-engine">✦ Styled by AI</span>
            {/* only a picture of the real button: nothing is saved and nothing can be clicked */}
            <div className="reel-save-spot">
              <span
                className={`reel-save${frame.phase === "press" ? " is-pressed" : ""}${saved ? " is-saved" : ""}`}
              >
                {/* both labels are always there, so the button keeps its width */}
                <span className="reel-save-label">Save this look ♡</span>
                <span className="reel-save-label is-after">
                  Saved <span className="reel-heart">♡</span>
                </span>
              </span>
              {pointing && <Pointer phase={frame.phase} />}
            </div>
            <span className="reel-spark is-one">✦</span>
            <span className="reel-spark is-two">✦</span>
            <span className="reel-spark is-three">✦</span>
          </div>
        </div>

        <div className="reel-compose">
          <p className="reel-draft">
            {draft === "" && <span className="reel-placeholder">Tell me your plans...</span>}
            {draft}
            {!sent && <span className="reel-caret" />}
          </p>
          <span className="reel-send">➤</span>
          {saved && (
            <div className="reel-toast-area">
              <p className={frame.phase === "done" ? "reel-toast is-leaving" : "reel-toast"}>
                <span className="reel-toast-icon">✓</span>
                Look has been saved ♡
              </p>
            </div>
          )}
        </div>

        <Keyboard pressed={keysFor(frame, scene.prompt)} press={frame.typed} />
      </div>

      {calm && (
        <button
          type="button"
          className="reel-toggle"
          onClick={() => setPlaying((on) => !on)}
          aria-label={playing ? "Pause the stylist animation" : "Play the stylist animation"}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d={playing ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2.5 1l8 5-8 5z"} />
          </svg>
          {playing ? "Pause" : "Play"}
        </button>
      )}
    </div>
  )
}

export default StylistReel
