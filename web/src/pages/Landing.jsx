import { lazy, Suspense, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import "../styles/pages/Landing.css"
import LandingDemo from "../components/LandingDemo"
import { TOPS, BOTTOMS, SHOES, PieceSvg } from "../components/demoPieces"
import { supabase } from "../lib/supabaseClient"
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_MODE, demoLoginAvailable } from "../lib/demo"
import { APP_NAME } from "../lib/brand"
import { scrollBehavior } from "../lib/motion"
import { useAutoHideBar } from "../lib/useAutoHideBar"

// both load after the page is on screen, so they never slow down the first picture
// if the file cannot load (no internet, or an old tab after a new deploy) the rest of the page stays
const Missing = () => <p className="lp-lead lp-loading">This preview could not load. Please refresh the page.</p>
const orMissing = (load) => lazy(() => load().catch(() => ({ default: Missing })))
const StylistReel = orMissing(() => import("../components/StylistReel"))
const StylistPreview = orMissing(() => import("../components/StylistPreview"))

const STEPS = [
  {
    number: "01",
    title: "Upload",
    text: "Snap a piece on your bed, floor, or hanger. No studio lighting required.",
  },
  {
    number: "02",
    title: "Cut out",
    text: "Backgrounds lift away automatically so every garment lands as a crisp studio plate.",
  },
  {
    number: "03",
    title: "Shuffle",
    text: "Pair tops, bottoms, and shoes. Lock the anchor piece, spin the rest, save the look.",
  },
  {
    number: "04",
    title: "Ask the stylist",
    text: "Tell the AI stylist your plans in the chat. It builds looks from your own rack, and you save the ones you love.",
  },
]

const scrollToDemo = () => {
  const demo = document.getElementById("demo")
  if (demo) demo.scrollIntoView({ behavior: scrollBehavior(), block: "start" })
}

const Landing = () => {
  const navigate = useNavigate()
  const barRef = useRef(null)
  // the same behavior as the menu bar of the app
  const bar = useAutoHideBar(barRef)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewUsed, setPreviewUsed] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const [demoError, setDemoError] = useState("")
  const togglePreview = () => {
    setPreviewOpen((open) => !open)
    setPreviewUsed(true)
  }

  // logs in with the shared demo account, then opens the closet
  const handleDemoLogin = async () => {
    if (demoLoading) return
    setDemoLoading(true)
    setDemoError("")
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      })
      if (error) {
        setDemoError("could not open the demo closet right now, please try again")
        return
      }
      navigate("/closet")
    } catch {
      setDemoError("could not reach the server, please try again")
    } finally {
      setDemoLoading(false)
    }
  }

  return (
    <div className="lp-shell">
      <div className="lp-plaid" aria-hidden="true" />

      <header ref={barRef} className={`lp-top is-${bar}`}>
        <Link to="/" className="lp-brand">
          <span className="lp-brand-mark" aria-hidden="true">✦</span>
          <span>{APP_NAME}</span>
        </Link>
        <nav className="lp-top-links" aria-label="Account">
          <Link to="/login" className="lp-link">Log in</Link>
          {!DEMO_MODE && (
            <Link to="/register" className="lp-btn lp-btn-small">Create my closet</Link>
          )}
        </nav>
      </header>

      <main className="lp-main">
        <section className="lp-hero">
          <div className="lp-hero-text">
            <span className="lp-eyebrow">
              <span className="lp-sparkle" aria-hidden="true">✦</span>
              SMART CLOSET · DIGITAL WARDROBE
            </span>
            <h1 className="lp-title">
              Never say <em>“I have nothing to wear”</em> again.
            </h1>
            <p className="lp-pitch">
              Photograph your clothes, watch messy backgrounds vanish, and shuffle
              tops, bottoms, and shoes until an outfit clicks. Save every look
              worth repeating.
            </p>
            <div className="lp-actions">
              {demoLoginAvailable && (
                <button
                  type="button"
                  className="lp-btn"
                  onClick={handleDemoLogin}
                  disabled={demoLoading}
                >
                  {demoLoading ? "Opening..." : "✦ Open the demo closet"}
                </button>
              )}
              <button type="button" className="lp-btn" onClick={scrollToDemo}>
                ✦ Try the demo
              </button>
              {!DEMO_MODE && (
                <Link to="/register" className="lp-btn lp-btn-ghost">
                  Create my closet
                </Link>
              )}
            </div>
            {demoError && (
              <p className="lp-hero-note" role="alert">{demoError}</p>
            )}
            <p className="lp-hero-note">
              Instant cutout previews · Lock-and-shuffle rack · Free archive
            </p>
          </div>

          <div className="lp-hero-art" aria-hidden="true">
            <div className="lp-art-card">
              <div className="lp-art-meta">
                <span>LOOK NO. 01</span>
                <span className="lp-art-pill">AUTO RACK</span>
              </div>
              <div className="lp-art-stack">
                <div className="lp-art-piece">
                  <PieceSvg piece={TOPS[0]} eager />
                </div>
                <div className="lp-art-piece">
                  <PieceSvg piece={BOTTOMS[1]} eager />
                </div>
                <div className="lp-art-piece lp-art-wide">
                  <PieceSvg piece={SHOES[0]} eager />
                </div>
              </div>
              <div className="lp-art-caption">
                <span>{TOPS[0]?.name || "Statement Top"}</span>
                <span>·</span>
                <span>{BOTTOMS[1]?.name || "Tailored Bottom"}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section" id="demo">
          <div className="lp-section-head">
            <span className="lp-eyebrow">
              <span className="lp-sparkle" aria-hidden="true">✦</span>
              INTERACTIVE PREVIEW · NO ACCOUNT NEEDED
            </span>
            <h2 className="lp-h2">Shuffle a tiny closet</h2>
            <p className="lp-lead">
              Swap tops, bottoms, and shoes with the arrows, lock your favorite
              piece, and hit Surprise me to test the pairing engine.
            </p>
          </div>
          <LandingDemo />
        </section>

        {/* The AI stylist: a chat that types by itself, and the one to try */}
        <section className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">
              <span className="lp-sparkle" aria-hidden="true">✦</span>
              MEET YOUR AI STYLIST
            </span>
            <h2 className="lp-h2">Tell it your plans, get your outfit</h2>
            <p className="lp-lead">
              Write what you are up to, like “date tonight, it is raining”. The
              stylist builds looks from the pieces you really own and tells you
              why they work. Save the ones you love.
            </p>
          </div>

          <div className="lp-reel">
            <Suspense fallback={null}>
              <StylistReel />
            </Suspense>
          </div>

          <div className="lp-actions lp-actions-center lp-try">
            <button
              type="button"
              className="lp-btn lp-btn-ghost"
              onClick={togglePreview}
              aria-expanded={previewOpen}
              aria-controls="stylist-preview"
            >
              {previewOpen ? "Close the preview" : "Try it yourself"}
            </button>
          </div>

          {/* stays mounted after the first click, so closing it does not lose the messages */}
          <div id="stylist-preview" hidden={!previewOpen}>
            {previewUsed && (
              <Suspense fallback={<p className="lp-lead lp-loading">Opening the preview...</p>}>
                <StylistPreview />
              </Suspense>
            )}
          </div>

          {!DEMO_MODE && (
            <div className="lp-actions lp-actions-center">
              <Link to="/register" className="lp-btn">Meet your stylist</Link>
            </div>
          )}
        </section>

        <section className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">HOW IT WORKS</span>
            <h2 className="lp-h2">From camera roll to lookbook in four steps</h2>
          </div>
          <ol className="lp-steps">
            {STEPS.map((step) => (
              <li className="lp-step" key={step.number}>
                <span className="lp-step-number">{step.number}</span>
                <h3 className="lp-step-title">{step.title}</h3>
                <p className="lp-step-text">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="lp-final">
          <span className="lp-eyebrow">
            <span className="lp-sparkle" aria-hidden="true">✦</span>
            READY WHEN YOUR RACK IS
          </span>
          <h2 className="lp-final-title">Your wardrobe, finally edited.</h2>
          <p className="lp-lead">
            Free to start. Your photos stay yours, and you can edit or wipe your
            archive anytime.
          </p>
          <div className="lp-actions lp-actions-center">
            {!DEMO_MODE && (
              <Link to="/register" className="lp-btn">Start my closet</Link>
            )}
            {demoLoginAvailable && (
              <button
                type="button"
                className="lp-btn lp-btn-ghost"
                onClick={handleDemoLogin}
                disabled={demoLoading}
              >
                {demoLoading ? "Opening..." : "Open the demo closet"}
              </button>
            )}
            <button type="button" className="lp-btn lp-btn-ghost" onClick={scrollToDemo}>
              Back to demo
            </button>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
<span>{APP_NAME} · Your wardrobe, styled by AI</span>        <Link to="/login" className="lp-link">Log in</Link>
      </footer>
    </div>
  )
}

export default Landing