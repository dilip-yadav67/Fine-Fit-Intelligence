import { db, commit, newId } from '../db.js'
import { hashPassword, checkPassword, makeToken } from '../auth.js'
import { HttpError, reply, requireUser, requireMember, GUEST_ID } from '../http.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DEFAULT_NOTIFY = { payments: true, members: true, classes: false }
const NOTIFY_KEYS = Object.keys(DEFAULT_NOTIFY)

const text = (v) => (typeof v === 'string' ? v.trim() : '')

// what the browser is allowed to see about a user (never the password)
const publicUser = (u) => ({ name: u.name, email: u.email, notify: u.notify, ...(u.guest && { guest: true }) })

/* ---- brute force protection: 10 wrong passwords per 15 minutes per address ---- */
const attempts = new Map()
const WINDOW = 15 * 60 * 1000
const MAX_FAILS = 10

function tooMany(ip) {
  const a = attempts.get(ip)
  if (a && a.resetAt < Date.now()) attempts.delete(ip)
  return (attempts.get(ip)?.count || 0) >= MAX_FAILS
}
function failed(ip) {
  const a = attempts.get(ip)
  if (a && a.resetAt > Date.now()) a.count++
  else attempts.set(ip, { count: 1, resetAt: Date.now() + WINDOW })
}

export const authRoutes = [
  // POST /register  { name, email, password }
  {
    method: 'POST',
    path: '/register',
    handler: async ({ body }) => {
      const name = text(body.name)
      const email = text(body.email).toLowerCase()
      const password = typeof body.password === 'string' ? body.password : ''

      if (!name) throw new HttpError(400, 'Please enter your full name.')
      if (!EMAIL.test(email)) throw new HttpError(400, 'Please enter a valid email.')
      if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters.')
      if (db.users.some((u) => u.email === email)) {
        throw new HttpError(409, 'An account with this email already exists.')
      }

      db.users.push({
        id: newId(),
        name: name.slice(0, 80),
        email,
        passwordHash: hashPassword(password),
        notify: { ...DEFAULT_NOTIFY },
        createdAt: new Date().toISOString(),
      })
      commit()
      return reply(201, { message: 'Account created. Please log in.' })
    },
  },

  // POST /login  { email, password }  ->  { name, email, notify, token }
  {
    method: 'POST',
    path: '/login',
    handler: async ({ body, ip }) => {
      if (tooMany(ip)) throw new HttpError(429, 'Too many failed attempts. Please try again in a few minutes.')

      const email = text(body.email).toLowerCase()
      const password = typeof body.password === 'string' ? body.password : ''
      const user = db.users.find((u) => u.email === email)

      if (!user || !checkPassword(password, user.passwordHash)) {
        failed(ip)
        throw new HttpError(401, 'Invalid email or password.')
      }
      attempts.delete(ip)
      return { ...publicUser(user), token: makeToken(user.id) }
    },
  },

  // POST /guest  ->  demo login without an account (view only, nothing can be changed)
  {
    method: 'POST',
    path: '/guest',
    handler: async () => ({
      name: 'Guest',
      email: '',
      guest: true,
      notify: { ...DEFAULT_NOTIFY },
      token: makeToken(GUEST_ID),
    }),
  },

  // GET /profile
  {
    method: 'GET',
    path: '/profile',
    handler: async ({ req }) => publicUser(requireUser(req)),
  },

  // PUT /profile  { name, notify }
  {
    method: 'PUT',
    path: '/profile',
    handler: async ({ req, body }) => {
      const user = requireMember(req) // guests cannot change anything
      const name = text(body.name)
      if (name) user.name = name.slice(0, 80)

      if (body.notify && typeof body.notify === 'object') {
        for (const key of NOTIFY_KEYS) {
          if (typeof body.notify[key] === 'boolean') user.notify[key] = body.notify[key]
        }
      }
      commit()
      return publicUser(user)
    },
  },
]