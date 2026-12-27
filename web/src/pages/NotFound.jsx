import { Link } from "react-router-dom"
import "../styles/pages/NotFound.css"

// shown when the address does not exist, for example /banana
const NotFound = ({ session }) => (
  <main className="nf-shell">
    <div className="nf-card">
      <span className="nf-eyebrow">
        <span className="nf-sparkle" aria-hidden="true">✦</span>
        ERROR 404
      </span>
      <h1 className="nf-title">Nothing to wear here.</h1>
      <p className="nf-text">
        This page does not exist. Maybe it moved, or the address has a typo.
      </p>
      <Link to="/" className="nf-btn">
        {session ? "Back to my closet" : "Back to the home page"}
      </Link>
    </div>
  </main>
)

export default NotFound