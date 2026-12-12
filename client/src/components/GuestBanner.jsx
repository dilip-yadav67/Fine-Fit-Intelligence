import { GUEST_MSG } from '../api'

// Shown at the top of every page while someone is browsing as a guest
export default function GuestBanner({ onExit }) {
  return (
    <div className="guestbar" role="status">
      <span><b>Guest mode</b> – {GUEST_MSG}</span>
      <button type="button" onClick={onExit}>Log in / Sign up</button>
    </div>
  )
}