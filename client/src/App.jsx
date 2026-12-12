import { useEffect, useLayoutEffect, useState } from 'react'
import AuthPage from './components/AuthPage'
import Header from './components/Header'
import GuestBanner from './components/GuestBanner'
import Hero from './components/Hero'
import Dashboard from './components/Dashboard'
import BuiltBy from './components/BuiltBy'
import Members from './pages/Members'
import Trainers from './pages/Trainers'
import Classes from './pages/Classes'
import Payments from './pages/Payments'
import Reports from './pages/Reports'
import Assistant from './pages/Assistant'
import Settings from './pages/Settings'
import { loadUi, applyUi } from './settings'
import './guest.css'

const KEY = 'fine-fit-user'
const PAGES = ['dashboard', 'members', 'trainers', 'classes', 'payments', 'reports', 'assistant', 'settings']

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

// page name comes from the address: ...#members
function getPage() {
  const name = window.location.hash.slice(1)
  return PAGES.includes(name) ? name : 'dashboard'
}

export default function App() {
  const [user, setUser] = useState(loadUser)
  const [page, setPage] = useState(getPage)
  const [ui, setUi] = useState(loadUi) // theme, colors, density

  // apply look & feel before the screen is painted (also on the login page)
  useLayoutEffect(() => applyUi(ui), [ui])

  useEffect(() => {
    const onChange = () => {
      setPage(getPage())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const saveUser = (u) => {
    localStorage.setItem(KEY, JSON.stringify(u))
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem(KEY)
    setUser(null)
  }

  // Login / Signup page comes first
  if (!user) return <AuthPage onLogin={saveUser} />

  return (
    <>
      <Header user={user} page={page} onLogout={logout} />
      {user.guest && <GuestBanner onExit={logout} />}

      {page === 'dashboard' && (
        <>
          <Hero />
          <Dashboard />
        </>
      )}
      {page === 'members' && <Members />}
      {page === 'trainers' && <Trainers />}
      {page === 'classes' && <Classes />}
      {page === 'payments' && <Payments />}
      {page === 'reports' && <Reports />}
      {page === 'assistant' && <Assistant />}
      {page === 'settings' && (
        <Settings user={user} onSave={saveUser} onLogout={logout} ui={ui} onUi={setUi} />
      )}

      <footer>
        Fine Fit Studio
        <BuiltBy />
      </footer>
    </>
  )
}