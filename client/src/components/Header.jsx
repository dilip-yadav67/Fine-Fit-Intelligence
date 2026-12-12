import { useEffect, useState } from 'react'
import BuiltBy from './BuiltBy'

const LINKS = ['Dashboard', 'Members', 'Trainers', 'Classes', 'Payments', 'Reports', 'Assistant', 'Settings']

export default function Header({ user, page = 'dashboard', onLogout }) {
  const [open, setOpen] = useState(false) // mobile sidebar

  // Esc closes the sidebar
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const initials = user.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <>
      <header>
        <button className="menu" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          ☰
        </button>
        <div className="logo">Fine Fit Studio</div>

        {/* Top bar on laptop, sidebar on mobile */}
        <nav className={open ? 'open' : ''} onClick={(e) => e.target.closest('a') && setOpen(false)}>
          {/* Dilip Yadav logo - only visible inside the mobile sidebar */}
          <div className="navlogo">
            <BuiltBy />
          </div>
          <div className="navhead">Menu</div>
          {LINKS.map((name) => {
            const id = name.toLowerCase()
            return (
              <a key={name} href={'#' + id} className={page === id ? 'on' : ''}>
                {name}
              </a>
            )
          })}

          <button className="out navout" onClick={onLogout}>{user.guest ? 'Log in / Sign up' : 'Log out'}</button>
        </nav>

        <div className="user">
          <div className="av">{initials}</div>
          <div>
            {user.name}
            <small>{user.guest ? 'Guest (view only)' : 'Admin'}</small>
          </div>
          <button className="out" onClick={onLogout}>{user.guest ? 'Log in / Sign up' : 'Log out'}</button>
        </div>
      </header>

      <div className={open ? 'scrim show' : 'scrim'} onClick={() => setOpen(false)} />
    </>
  )
}