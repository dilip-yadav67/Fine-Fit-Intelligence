import { db } from '../db.js'
import { requireUser } from '../http.js'

const sumBy = (items, status) =>
  items.filter((p) => p.status === status).reduce((total, p) => total + p.amount, 0)

const paymentSummary = () => ({
  collected: sumBy(db.payments, 'Paid'),
  pending: sumBy(db.payments, 'Pending'),
  failed: sumBy(db.payments, 'Failed'),
})

export const listRoutes = [
  { method: 'GET', path: '/trainers', handler: async ({ req }) => (requireUser(req), db.trainers) },

  { method: 'GET', path: '/classes', handler: async ({ req }) => (requireUser(req), db.classes) },

  // payments + totals for the three summary cards
  {
    method: 'GET',
    path: '/payments',
    handler: async ({ req }) => {
      requireUser(req)
      return { summary: paymentSummary(), items: db.payments }
    },
  },

  // numbers for the Reports page
  {
    method: 'GET',
    path: '/reports',
    handler: async ({ req }) => {
      requireUser(req)
      const count = (status) => db.members.filter((m) => m.status === status).length
      return {
        totals: { members: db.members.length, trainers: db.trainers.length, classes: db.classes.length },
        membership: { active: count('Active'), expired: count('Expired'), pending: count('Pending') },
        revenue: paymentSummary(),
        monthlyRevenue: db.monthlyRevenue,
        attendance: db.classes.map((c) => ({ name: c.name, percent: c.attendance })),
      }
    },
  },
]
