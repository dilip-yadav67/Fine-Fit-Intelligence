import { config } from './config.js'
import { readToken } from './auth.js'
import { db } from './db.js'

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// A handler normally returns plain data (sent with status 200).
// To send another status, return reply(201, data).
class Reply {
  constructor(status, data) {
    this.status = status
    this.data = data
  }
}
export const reply = (status, data) => new Reply(status, data)
export const isReply = (x) => x instanceof Reply

const MAX_BODY = 100 * 1024 // 100 KB is plenty for this app

export function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(new HttpError(413, 'Request is too large.'))
        req.destroy()
      } else chunks.push(chunk)
    })
    req.on('end', () => {
      if (!chunks.length) return resolve({})
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString())
        resolve(body && typeof body === 'object' ? body : {})
      } catch {
        reject(new HttpError(400, 'Request body must be valid JSON.'))
      }
    })
    req.on('error', reject)
  })
}

export function send(res, status, data) {
  const body = status === 204 ? '' : JSON.stringify(data)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(body)
}

export function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', config.corsOrigin)
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Vary', 'Origin')
}

// Guest (demo) visitors get a token for this special id. Real user ids are numbers, so it can never clash.
export const GUEST_ID = 'guest'
export const GUEST_MESSAGE = 'Guest mode is view-only. Please log in or sign up to make any changes.'
const GUEST_USER = { guest: true, name: 'Guest', email: '', notify: { payments: true, members: true, classes: false } }

// finds the logged in user (or the guest) from the "Authorization: Bearer <token>" header.
// Use this for pages that only READ data.
export function requireUser(req) {
  const header = req.headers.authorization || ''
  const id = readToken(header.startsWith('Bearer ') ? header.slice(7) : '')
  if (id === GUEST_ID) return GUEST_USER
  const user = id && db.users.find((u) => u.id === id)
  if (!user) throw new HttpError(401, 'Please log in again.')
  return user
}

// Same as requireUser, but guests are refused. Use this for anything that CHANGES data.
export function requireMember(req) {
  const user = requireUser(req)
  if (user.guest) throw new HttpError(403, GUEST_MESSAGE)
  return user
}
