import { useState, useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import Login from "./pages/Login"
import Closet from "./pages/Closet"
import { supabase } from "./lib/supabaseClient"
import { DEMO_MODE } from "./lib/demo"
import Register from "./pages/Register"
import Shuffle from "./pages/Shuffle"
import Looks from "./pages/Looks"
import Settings from "./pages/Settings"
import Overview from "./pages/Overview"
import AtelierNav from "./components/AtelierNav"
import Landing from "./pages/Landing"
import StylistChat from "./components/StylistChat"
import WakingBanner from "./components/WakingBanner"
import NotFound from "./pages/NotFound"

const App = () => {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  // true after the visitor pressed Logout: then private pages lead to "/" and not to "/login"
  const [loggedOut, setLoggedOut] = useState(false)

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      // if the session cannot be read, carry on as "logged out" instead of loading forever
      .catch(() => setSession(null))
      .finally(() => setLoading(false))
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      if (event === "SIGNED_IN") setLoggedOut(false)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // used by the menu, the settings page and "delete account".
  // setLoggedOut comes first: signOut ends the session, and the private page that is still
  // open must already know that this visitor goes to the landing page
  const handleLogout = async (options) => {
    setLoggedOut(true)
    const { error } = await supabase.auth.signOut(options)
    // still logged in (for example no internet), so nothing changes
    if (error) setLoggedOut(false)
  }

  // where a private page sends a visitor without a session
  const leave = loggedOut ? <Navigate to="/" replace /> : <Navigate to="/login" />

  if (loading) {
    return <p>loading...</p>
  }

  return (
    <>
      <AtelierNav session={session} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={session ? <Navigate to="/closet" replace /> : <Landing />} />
        <Route path="/closet" element={session ? <Closet session={session} /> : leave} />
        <Route path="/login" element={session ? <Navigate to="/closet" /> : <Login />} />
        {/* on the public demo nobody can register, so this page sends them to the login */}
        <Route
          path="/register"
          element={
            session
              ? <Navigate to="/closet" />
              : DEMO_MODE
                ? <Navigate to="/login" replace />
                : <Register />
          }
        />
        <Route path="/shuffle" element={session ? <Shuffle session={session} /> : leave} />
        <Route path="/looks" element={session ? <Looks session={session} /> : leave} />
        <Route path="/overview" element={session ? <Overview session={session} /> : leave} />
        <Route path="/settings" element={session ? <Settings session={session} onLogout={handleLogout} /> : leave} />
        {/* any other address shows the 404 page (it has the menu too, so you can log out there) */}
        <Route path="*" element={!session && loggedOut ? leave : <NotFound session={session} />} />
      </Routes>

      <StylistChat session={session} />
      <WakingBanner />
    </>
  )
}

export default App