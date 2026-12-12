import Icon from './Icon'

// colors come from CSS variables, so Settings (theme / main color) changes them
const ACCENT = 'var(--accent)'
const RED = 'var(--red)'
const TEXT = 'var(--text)'
const MUTED = 'var(--muted)'

/* ---------- Membership donut ---------- */
const MEMBERS = [
  { label: 'Active', pct: 70, color: ACCENT, start: 0 }, // start = % already drawn before this slice
  { label: 'Expired', pct: 20, color: RED, start: 70 },
  { label: 'Pending', pct: 10, color: TEXT, start: 90 },
]

export function MembershipPanel() {
  const R = 60
  const C = 2 * Math.PI * R // circle length

  return (
    <div className="card">
      <div className="ph"><h3>Membership Overview</h3><span>This Month</span></div>
      <div className="donut">
        <svg viewBox="0 0 160 160" width="170" height="170" role="img" aria-label="Active 70%, Expired 20%, Pending 10%">
          <g transform="rotate(-90 80 80)" fill="none" strokeWidth="22">
            {MEMBERS.map((m) => (
              <circle key={m.label} cx="80" cy="80" r={R} stroke={m.color}
                strokeDasharray={`${(m.pct / 100) * C} ${C}`} strokeDashoffset={-(m.start / 100) * C} />
            ))}
          </g>
          <text x="80" y="82" textAnchor="middle" fill={TEXT} fontSize="26" fontWeight="700">245</text>
          <text x="80" y="100" textAnchor="middle" fill={MUTED} fontSize="11">Members</text>
        </svg>
        <div className="legend">
          {MEMBERS.map((m) => (
            <div key={m.label}>
              <i style={{ background: m.color }} />
              {m.label}
              <b>{m.pct}%</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- Revenue line chart ---------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const REVENUE = [32, 60, 85, 70, 90, 124.5] // in thousands (₹)

export function RevenuePanel() {
  const pts = REVENUE.map((v, i) => ({ x: 40 + i * 64, y: 170 - v })) // 1k = 1px
  const line = pts.map((p) => `${p.x},${p.y}`).join(' ')
  const last = pts[pts.length - 1]

  return (
    <div className="card">
      <div className="ph"><h3>Revenue Overview</h3><span>This Month</span></div>
      <svg viewBox="0 0 400 210" width="100%" role="img" aria-label="Revenue rising from January to June, reaching ₹1,24,500">
        <g stroke="var(--line)">
          {[170, 120, 70, 20].map((y) => <line key={y} x1="40" x2="390" y1={y} y2={y} />)}
        </g>
        <g fill={MUTED} fontSize="11" textAnchor="end">
          <text x="34" y="174">0k</text><text x="34" y="124">50k</text>
          <text x="34" y="74">1L</text><text x="34" y="24">1.5L</text>
        </g>
        <polygon points={`${line} ${last.x},170 40,170`} fill={ACCENT} fillOpacity="0.14" />
        <polyline points={line} fill="none" stroke={ACCENT} strokeWidth="3" strokeLinejoin="round" />
        <g fill="var(--card)" stroke={ACCENT} strokeWidth="2.5">
          {pts.map((p) => <circle key={p.x} cx={p.x} cy={p.y} r="4" />)}
        </g>
        <rect x="290" y="2" width="100" height="26" rx="8" fill="var(--card)" stroke="var(--brand)" />
        <text x="340" y="20" textAnchor="middle" fill={TEXT} fontSize="13" fontWeight="700">₹1,24,500</text>
        <g fill={MUTED} fontSize="11" textAnchor="middle">
          {MONTHS.map((m, i) => <text key={m} x={40 + i * 64} y="192">{m}</text>)}
        </g>
      </svg>
    </div>
  )
}

/* ---------- Recent activity ---------- */
const ACTIVITY = [
  { icon: 'userPlus', tone: 'g', label: 'New member added', title: 'Rahul Sharma', time: '2 min ago' },
  { icon: 'calendar', tone: 'r', label: 'New class scheduled', title: 'Yoga Session', time: '5 min ago' },
  { icon: 'card', tone: 'w', label: 'Payment received', title: '₹2,000', time: '10 min ago' },
]

export function ActivityPanel() {
  return (
    <div className="card">
      <div className="ph"><h3>Recent Activity</h3><span style={{ color: ACCENT }}>View All</span></div>
      <ul className="act">
        {ACTIVITY.map((a) => (
          <li key={a.label}>
            <div className={'ic ' + a.tone}><Icon name={a.icon} /></div>
            <div>
              <small>{a.label}</small>
              <b>{a.title}</b>
              <small>{a.time}</small>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
