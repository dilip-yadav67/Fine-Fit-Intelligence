import { db, commit } from '../db.js'
import { HttpError, reply, requireUser, requireMember } from '../http.js'

const PLANS = ['Monthly', 'Quarterly', 'Yearly']
const STATUSES = ['Active', 'Expired', 'Pending']

// today's date like "07 Dec 2026" (Indian time)
const today = () =>
  new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })

export const memberRoutes = [
  // GET /members  ->  [ { name, phone, plan, status, joined } ]
  {
    method: 'GET',
    path: '/members',
    handler: async ({ req }) => {
      requireUser(req)
      return db.members
    },
  },

  // POST /members  { name, phone, plan, status }
  {
    method: 'POST',
    path: '/members',
    handler: async ({ req, body }) => {
      requireMember(req)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
      const plan = body.plan || 'Monthly'
      const status = body.status || 'Active'

      if (!name) throw new HttpError(400, 'Please enter the full name.')
      if (!/^\d{10}$/.test(phone)) throw new HttpError(400, 'Phone number must be 10 digits.')
      if (!PLANS.includes(plan)) throw new HttpError(400, 'Plan must be Monthly, Quarterly or Yearly.')
      if (!STATUSES.includes(status)) throw new HttpError(400, 'Status must be Active, Pending or Expired.')
      if (db.members.some((m) => m.phone === phone)) {
        throw new HttpError(409, 'A member with this phone number already exists.')
      }

      const member = { name: name.slice(0, 80), phone, plan, status, joined: today() }
      db.members.unshift(member) // newest first, like the screen
      commit()
      return reply(201, member)
    },
  },

  // DELETE /members/:phone
  {
    method: 'DELETE',
    path: '/members/:phone',
    handler: async ({ req, params }) => {
      requireMember(req)
      const i = db.members.findIndex((m) => m.phone === params.phone)
      if (i === -1) throw new HttpError(404, 'Member not found.')
      db.members.splice(i, 1)
      commit()
      return { message: 'Member removed.' }
    },
  },
]