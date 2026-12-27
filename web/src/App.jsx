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

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      // if the session cannot be read, carry on as "logged out" instead of loading forever
      .catch(() => setSession(null))
      .finally(() => setLoading(false))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) {
    return <p>loading...</p>
  }

  return (
    <>
      <AtelierNav session={session} />
      <Routes>
        <Route path="/" element={session ? <Navigate to="/closet" replace /> : <Landing />} />
        <Route path="/closet" element={session ? <Closet session={session} /> : <Navigate to="/login" />} />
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
        <Route path="/shuffle" element={session ? <Shuffle session={session} /> : <Navigate to="/login" />} />
        <Route path="/looks" element={session ? <Looks session={session} /> : <Navigate to="/login" />} />
        <Route path="/overview" element={session ? <Overview session={session} /> : <Navigate to="/login" />} />
        <Route path="/settings" element={session ? <Settings session={session} /> : <Navigate to="/login" />} />
        {/* any other address shows the 404 page */}
        <Route path="*" element={<NotFound session={session} />} />
      </Routes>

      <StylistChat session={session} />
      <WakingBanner />
    </>
  )
}

export default App