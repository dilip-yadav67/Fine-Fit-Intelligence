import { useState } from 'react'
import { post } from '../api'
import BuiltBy from './BuiltBy'

const EMPTY = { name: '', email: '', password: '', confirm: '' }

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [form, setForm] = useState(EMPTY)
  const [msg, setMsg] = useState({ text: '', ok: false })
  const [busy, setBusy] = useState(false)
  const isLogin = mode === 'login'

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const switchMode = (m) => {
    setMode(m)
    setForm(EMPTY)
    setMsg({ text: '', ok: false })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!isLogin && form.password !== form.confirm) {
      return setMsg({ text: 'Passwords do not match.', ok: false })
    }

    setBusy(true)
    try {
      const body = isLogin
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password }
      const { ok, data } = await post(isLogin ? '/login' : '/register', body)

      if (!ok) {
        setMsg({ text: data.message || 'Something went wrong.', ok: false })
      } else if (isLogin) {
        onLogin({
          name: data.name || data.user?.name || form.email.split('@')[0],
          email: form.email,
          token: data.token,
          notify: data.notify,
        })
      } else {
        setMode('login')
        setForm(EMPTY)
        setMsg({ text: data.message || 'Account created. Please log in.', ok: true })
      }
    } catch {
      setMsg({ text: 'Cannot reach the server. Check that the backend is running.', ok: false })
    }
    setBusy(false)
  }

  // enter without an account: view only, nothing can be changed
  const demo = async () => {
    setBusy(true)
    setMsg({ text: '', ok: false })
    try {
      const { ok, data } = await post('/guest', {})
      if (ok) {
        onLogin({ name: 'Guest', email: '', guest: true, token: data.token, notify: data.notify })
        return
      }
      setMsg({ text: data.message || 'Something went wrong.', ok: false })
    } catch {
      setMsg({ text: 'Cannot reach the server. Check that the backend is running.', ok: false })
    }
    setBusy(false)
  }

  return (
    <div className="auth">
      <div className="abox">
        <div className="abrand">Fine Fit Studio</div>
        <form className="acard" onSubmit={submit}>
          <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p>{isLogin ? 'Log in to open your dashboard.' : 'Sign up to start your fitness journey.'}</p>

          <div className="tabs">
            <button type="button" className={isLogin ? 'on' : ''} onClick={() => switchMode('login')}>Log in</button>
            <button type="button" className={!isLogin ? 'on' : ''} onClick={() => switchMode('signup')}>Sign up</button>
          </div>

          {!isLogin && (
            <>
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" value={form.name} onChange={change} autoComplete="name" required />
            </>
          )}

          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={change} autoComplete="email" required />

          <label htmlFor="password">Password{!isLogin && ' (6+ characters)'}</label>
          <input id="password" name="password" type="password" value={form.password} onChange={change}
            minLength={isLogin ? undefined : 6} autoComplete={isLogin ? 'current-password' : 'new-password'} required />

          {!isLogin && (
            <>
              <label htmlFor="confirm">Confirm password</label>
              <input id="confirm" name="confirm" type="password" value={form.confirm} onChange={change}
                autoComplete="new-password" required />
            </>
          )}

          <button className="sub" type="submit" disabled={busy}>
            {busy ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}
          </button>
          <button className="sub demo" type="button" onClick={demo} disabled={busy}>Try demo</button>
          <div className={msg.ok ? 'msg ok' : 'msg'} role="alert">{msg.text}</div>
        </form>
        <BuiltBy />
      </div>
    </div>
  )
}