import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead'
import { STATUS_TONE, initials } from '../data'
import { loadMembers, addMember, removeMember } from '../members'
import { isGuest, GUEST_MSG } from '../api'

const FILTERS = ['All', 'Active', 'Expired', 'Pending']
const PLANS = ['Monthly', 'Quarterly', 'Yearly']
const EMPTY = { name: '', phone: '', plan: 'Monthly', status: 'Active' }

export default function Members() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [msg, setMsg] = useState({ text: '', ok: false })

  const guest = isGuest()
  const NO_SERVER = 'Cannot reach the server. Check that the backend is running.'

  // get the members from the backend
  useEffect(() => {
    let alive = true
    loadMembers()
      .then(({ ok, data }) => {
        if (!alive) return
        if (ok) setMembers(data)
        else setMsg({ text: data.message || 'Something went wrong.', ok: false })
        setLoading(false)
      })
      .catch(() => {
        if (!alive) return
        setMsg({ text: NO_SERVER, ok: false })
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const closeForm = () => {
    setAdding(false)
    setForm(EMPTY)
  }

  const add = async (e) => {
    e.preventDefault()
    if (guest) return setMsg({ text: GUEST_MSG, ok: false })
    const name = form.name.trim()
    const phone = form.phone.trim()

    if (!/^\d{10}$/.test(phone)) {
      return setMsg({ text: 'Phone number must be 10 digits.', ok: false })
    }
    if (members.some((m) => m.phone === phone)) {
      return setMsg({ text: 'A member with this phone number already exists.', ok: false })
    }

    try {
      const { ok, data } = await addMember({ name, phone, plan: form.plan, status: form.status })
      if (!ok) return setMsg({ text: data.message || 'Something went wrong.', ok: false })
      setMembers([data, ...members])
      setMsg({ text: `${name} added.`, ok: true })
      closeForm()
    } catch {
      setMsg({ text: NO_SERVER, ok: false })
    }
  }

  const remove = async (m) => {
    if (guest) return setMsg({ text: GUEST_MSG, ok: false })
    if (!window.confirm(`Remove ${m.name}?`)) return
    try {
      const { ok, data } = await removeMember(m.phone)
      if (!ok) return setMsg({ text: data.message || 'Something went wrong.', ok: false })
      setMembers(members.filter((x) => x.phone !== m.phone))
      setMsg({ text: `${m.name} removed.`, ok: true })
    } catch {
      setMsg({ text: NO_SERVER, ok: false })
    }
  }

  const list = members.filter(
    (m) =>
      (filter === 'All' || m.status === filter) &&
      m.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="page">
      <PageHead title="Members" text="See who has joined and whose membership is active." />

      <div className="toolbar">
        <input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="chips">
          {FILTERS.map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        <button
          className={guest ? 'addbtn locked' : 'addbtn'}
          title={guest ? GUEST_MSG : undefined}
          onClick={() => {
            if (guest) return setMsg({ text: GUEST_MSG, ok: false })
            setAdding(!adding)
            setMsg({ text: '', ok: false })
          }}
        >
          {guest ? '🔒 Add member' : adding ? 'Cancel' : '+ Add member'}
        </button>
      </div>

      {adding && (
        <form className="card addform" onSubmit={add}>
          <h3>New member</h3>
          <div className="fields">
            <div>
              <label htmlFor="m-name">Full name</label>
              <input id="m-name" name="name" value={form.name} onChange={change} required autoFocus />
            </div>
            <div>
              <label htmlFor="m-phone">Phone number</label>
              <input id="m-phone" name="phone" type="tel" inputMode="numeric" maxLength={10}
                value={form.phone} onChange={change} required />
            </div>
            <div>
              <label htmlFor="m-plan">Plan</label>
              <select id="m-plan" name="plan" value={form.plan} onChange={change}>
                {PLANS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="m-status">Status</label>
              <select id="m-status" name="status" value={form.status} onChange={change}>
                <option>Active</option>
                <option>Pending</option>
              </select>
            </div>
          </div>
          <div className="actions">
            <button className="sub" type="submit">Save member</button>
            <button className="sub ghost" type="button" onClick={closeForm}>Cancel</button>
          </div>
        </form>
      )}

      <div className={msg.ok ? 'msg ok' : 'msg'} role="status">{msg.text}</div>

      <div className="card flush">
        <table>
          <thead>
            <tr><th>Member</th><th>Phone</th><th>Plan</th><th>Joined</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {list.map((m, i) => (
              <tr key={m.phone}>
                <td><div className="who"><span className={'mini ' + 'grw'[i % 3]}>{initials(m.name)}</span>{m.name}</div></td>
                <td>{m.phone}</td>
                <td>{m.plan}</td>
                <td>{m.joined}</td>
                <td><span className={'badge ' + STATUS_TONE[m.status]}>{m.status}</span></td>
                <td><button className={guest ? 'linkbtn locked' : 'linkbtn'} title={guest ? GUEST_MSG : undefined} onClick={() => remove(m)} aria-label={'Remove ' + m.name}>Remove</button></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="6">{loading ? 'Loading members...' : 'No members found.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}