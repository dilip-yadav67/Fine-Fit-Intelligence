import { useState } from 'react'
import PageHead from '../components/PageHead'
import { ACCENTS, BRANDS, DEFAULT_UI } from '../settings'
import { put, GUEST_MSG } from '../api'

const NOTIFY = [
  { key: 'payments', label: 'Payment received' },
  { key: 'members', label: 'New member added' },
  { key: 'classes', label: 'Class schedule changes' },
]

export default function Settings({ user, onSave, onLogout, ui, onUi }) {
  const [name, setName] = useState(user.name)
  const [notify, setNotify] = useState(user.notify || { payments: true, members: true, classes: false })
  const [saved, setSaved] = useState(false)
  const guest = !!user.guest

  const set = (key, value) => onUi({ ...ui, [key]: value }) // changes show instantly

  const save = async (e) => {
    e.preventDefault()
    if (guest) return setSaved(false) // blocked: the message below explains why
    // also keep the profile on the backend (if the server is off, it is still saved in this browser)
    try {
      await put('/profile', { name: name.trim(), notify })
    } catch {
      /* server not reachable: ignore */
    }
    onSave({ ...user, name: name.trim() || user.name, notify })
    setSaved(true)
  }

  return (
    <div className="page">
      <PageHead title="Settings" text="Make the app look the way you like, and manage your profile." />

      {/* ---------- Appearance (applies instantly) ---------- */}
      <div className="card form">
        <h3>Appearance</h3>

        <p className="lbl">Theme</p>
        <div className="chips">
          {['dark', 'light'].map((t) => (
            <button key={t} className={ui.theme === t ? 'on' : ''} onClick={() => set('theme', t)}>
              {t === 'dark' ? 'Dark' : 'Light'}
            </button>
          ))}
        </div>

        <p className="lbl">Main color</p>
        <div className="swatches">
          {Object.entries(ACCENTS).map(([key, a]) => (
            <button key={key} className={ui.accent === key ? 'swatch on' : 'swatch'}
              style={{ background: a[ui.theme] }} title={a.label} aria-label={a.label}
              aria-pressed={ui.accent === key} onClick={() => set('accent', key)} />
          ))}
        </div>

        <p className="lbl">Header color</p>
        <div className="swatches">
          {Object.entries(BRANDS).map(([key, b]) => (
            <button key={key} className={ui.brand === key ? 'swatch on' : 'swatch'}
              style={{ background: b.color }} title={b.label} aria-label={b.label}
              aria-pressed={ui.brand === key} onClick={() => set('brand', key)} />
          ))}
        </div>

        <p className="lbl">Table spacing</p>
        <div className="chips">
          {['comfortable', 'compact'].map((d) => (
            <button key={d} className={ui.density === d ? 'on' : ''} onClick={() => set('density', d)}>
              {d === 'comfortable' ? 'Comfortable' : 'Compact'}
            </button>
          ))}
        </div>

        <div className="actions">
          <button className="sub ghost" type="button" onClick={() => onUi(DEFAULT_UI)}>Reset appearance</button>
        </div>
      </div>

      {/* ---------- Profile ---------- */}
      <form className="card form" onSubmit={save}>
        <h3>Profile</h3>

        <label htmlFor="sname">Your name</label>
        <input id="sname" value={name} onChange={(e) => { setName(e.target.value); setSaved(false) }} />

        <label htmlFor="semail">Email</label>
        <input id="semail" value={user.email} disabled />

        <h3 className="sub-h">Notifications</h3>
        {NOTIFY.map((n) => (
          <label key={n.key} className="check">
            <input
              type="checkbox"
              checked={!!notify[n.key]}
              onChange={(e) => { setNotify({ ...notify, [n.key]: e.target.checked }); setSaved(false) }}
            />
            {n.label}
          </label>
        ))}

        <div className="actions">
          <button className={guest ? 'sub locked' : 'sub'} type="submit">{guest ? '🔒 Save changes' : 'Save changes'}</button>
          <button className="sub ghost" type="button" onClick={onLogout}>{guest ? 'Log in / Sign up' : 'Log out'}</button>
        </div>
        {guest ? <div className="msg" role="alert">{GUEST_MSG}</div> : <div className="msg ok" role="status">{saved ? 'Saved.' : ''}</div>}
      </form>
    </div>
  )
}