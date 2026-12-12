import crypto from 'node:crypto'
import { config } from './config.js'

/* ---------- passwords (scrypt, built into Node) ---------- */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function checkPassword(password, stored) {
  const [salt, hash] = String(stored).split(':')
  if (!salt || !hash) return false
  const a = Buffer.from(hash, 'hex')
  const b = crypto.scryptSync(password, salt, 64)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

/* ---------- login tokens (signed, expire after config.tokenDays) ---------- */
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url')
const sign = (data) => crypto.createHmac('sha256', config.secret).update(data).digest('base64url')

export function makeToken(userId) {
  const head = b64({ alg: 'HS256', typ: 'JWT' })
  const body = b64({ sub: userId, exp: Math.floor(Date.now() / 1000) + config.tokenDays * 86400 })
  return `${head}.${body}.${sign(`${head}.${body}`)}`
}

// returns the user id, or null if the token is missing / fake / expired
export function readToken(token) {
  const parts = String(token || '').split('.')
  if (parts.length !== 3) return null
  const expected = Buffer.from(sign(`${parts[0]}.${parts[1]}`))
  const given = Buffer.from(parts[2])
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null
  try {
    const body = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
    return body.exp > Date.now() / 1000 ? body.sub : null
  } catch {
    return null
  }
}
