import { db } from '../db.js'
import { config } from '../config.js'
import { HttpError, requireUser } from '../http.js'

// Google Gemini. The API key stays on the server (server/.env), never in the browser.
const BASE = process.env.GEMINI_API_URL || 'https://generativelanguage.googleapis.com/v1beta'

const MAX_MESSAGES = 12 // only the latest messages are sent to Gemini
const MAX_CHARS = 1000 // longest message accepted

/* ---- limit: 20 questions per 10 minutes per address (protects your Gemini quota) ---- */
const hits = new Map()
const WINDOW = 10 * 60 * 1000
const MAX_ASKS = 20

function limited(ip) {
  const now = Date.now()
  const h = hits.get(ip)
  if (!h || h.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW })
    return false
  }
  h.count++
  return h.count > MAX_ASKS
}

const RULES = `You are the AI assistant of Fine Fit Studio, a gym management app.
Answer questions about the gym using ONLY the data below. If the data does not have the answer, say so - never invent numbers.
You can only read data. You cannot add, edit or delete anything; tell the user to use the app pages for that.
Reply in the language the user writes in (English, Hindi or Hinglish). Keep answers short and clear.
Use plain text only: no markdown, no asterisks, no tables. For lists, put each item on its own line starting with "- ".`

// a short summary of the gym data (phone numbers are NOT sent to Google)
function gymData() {
  const count = (s) => db.members.filter((m) => m.status === s).length
  const money = (s) => db.payments.filter((p) => p.status === s).reduce((t, p) => t + p.amount, 0)
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })

  return `
Today: ${today}
Members: ${db.members.length} total, ${count('Active')} active, ${count('Expired')} expired, ${count('Pending')} pending
${db.members.map((m) => `- ${m.name} | ${m.plan} | ${m.status} | joined ${m.joined}`).join('\n')}

Trainers:
${db.trainers.map((t) => `- ${t.name} | ${t.speciality} | ${t.experience} yrs | ${t.members} members`).join('\n')}

Classes:
${db.classes.map((c) => `- ${c.name} | ${c.trainer} | ${c.time} | ${c.booked}/${c.seats} seats booked | ${c.attendance}% attendance`).join('\n')}

Payments (Rs): collected ${money('Paid')}, pending ${money('Pending')}, failed ${money('Failed')}
${db.payments.map((p) => `- ${p.member} | Rs ${p.amount} | ${p.date} | ${p.method} | ${p.status}`).join('\n')}

Monthly revenue (Rs): ${db.monthlyRevenue.map((m) => `${m.month} ${m.amount}`).join(', ')}`
}

// [{ role: 'user' | 'assistant', text }]  ->  Gemini format, starting and ending with the user
function toGeminiMessages(list) {
  if (!Array.isArray(list)) return []
  const clean = list
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text.trim().slice(0, MAX_CHARS) }] }))
  while (clean.length && clean[0].role !== 'user') clean.shift()
  return clean
}

export const aiRoutes = [
  // POST /ai/chat  { messages: [{ role, text }] }  ->  { reply }   (guests may ask too: it only reads)
  {
    method: 'POST',
    path: '/ai/chat',
    handler: async ({ req, body, ip }) => {
      requireUser(req)
      if (!config.geminiKey) {
        throw new HttpError(503, 'AI is not set up yet. Add GEMINI_API_KEY in server/.env and restart the server.')
      }

      const contents = toGeminiMessages(body.messages)
      if (!contents.length || contents[contents.length - 1].role !== 'user') {
        throw new HttpError(400, 'Please type a question.')
      }
      if (limited(ip)) throw new HttpError(429, 'Too many questions. Please wait a few minutes.')

      let res
      try {
        res = await fetch(`${BASE}/models/${encodeURIComponent(config.geminiModel)}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: RULES + '\n' + gymData() }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
          }),
          signal: AbortSignal.timeout(30000),
        })
      } catch {
        throw new HttpError(502, 'Could not reach Gemini. Please try again.')
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        console.error('Gemini error:', res.status, data.error?.message)
        if (res.status === 429) throw new HttpError(429, 'Gemini is busy right now. Please try again in a minute.')
        if (res.status === 400 || res.status === 403 || res.status === 404) {
          throw new HttpError(502, 'Gemini rejected the request. Check GEMINI_API_KEY and GEMINI_MODEL in server/.env.')
        }
        throw new HttpError(502, 'Gemini had a problem. Please try again.')
      }

      const parts = data.candidates?.[0]?.content?.parts || []
      const reply = parts.filter((p) => !p.thought && p.text).map((p) => p.text).join('').trim()
      return { reply: reply || 'Sorry, I could not answer that. Please try asking in a different way.' }
    },
  },
]