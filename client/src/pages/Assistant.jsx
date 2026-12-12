import { useEffect, useRef, useState } from 'react'
import PageHead from '../components/PageHead'
import { post } from '../api'
import '../ai.css'

const IDEAS = [
  'How many members have expired?',
  'Which class is almost full?',
  'How much payment is pending?',
  'Who is our most experienced trainer?',
]
const NO_SERVER = 'Cannot reach the server. Check that the backend is running.'

export default function Assistant() {
  const [chat, setChat] = useState([]) // [{ role: 'user' | 'assistant', text }]
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useRef(null)

  // keep the newest message in view
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [chat, busy])

  const send = async (text) => {
    const q = text.trim()
    if (!q || busy) return
    const next = [...chat, { role: 'user', text: q }]
    setChat(next)
    setInput('')
    setError('')
    setBusy(true)
    try {
      const { ok, data } = await post('/ai/chat', { messages: next })
      if (ok) setChat([...next, { role: 'assistant', text: data.reply }])
      else setError(data.message || 'Something went wrong.')
    } catch {
      setError(NO_SERVER)
    }
    setBusy(false)
  }

  const submit = (e) => {
    e.preventDefault()
    send(input)
  }

  return (
    <div className="page">
      <PageHead title="AI Assistant" text="Ask anything about your members, classes and payments. Powered by Google Gemini." />

      <div className="card aichat">
        <div className="aimsgs" aria-live="polite">
          {chat.length === 0 && (
            <div className="aiempty">
              <p>Try asking:</p>
              <div className="chips">
                {IDEAS.map((q) => (
                  <button key={q} type="button" onClick={() => send(q)} disabled={busy}>{q}</button>
                ))}
              </div>
            </div>
          )}

          {chat.map((m, i) => (
            <div key={i} className={'bubble ' + (m.role === 'user' ? 'me' : 'bot')}>{m.text}</div>
          ))}
          {busy && <div className="bubble bot dim">Thinking...</div>}
          <div ref={end} />
        </div>

        <div className="msg" role="alert">{error}</div>

        <form className="aiform" onSubmit={submit}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            maxLength={1000}
            aria-label="Your question"
          />
          <button className="sub" type="submit" disabled={busy || !input.trim()}>Send</button>
        </form>
      </div>
    </div>
  )
}