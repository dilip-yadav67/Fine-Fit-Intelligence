import Icon from './Icon'
import { MembershipPanel, RevenuePanel, ActivityPanel } from './Panels'

// tone: g = green, r = red, w = white
const COLOR = { g: 'var(--accent)', r: 'var(--red)', w: 'var(--text)' }

const STATS = [
  { icon: 'users', tone: 'g', value: '245', label: 'Total Members', up: '12%' },
  { icon: 'calendarCheck', tone: 'r', value: '48', label: 'Active Classes', up: '8%' },
  { icon: 'coins', tone: 'w', value: '₹1,24,500', label: 'Total Revenue', up: '18%' },
  { icon: 'dumbbell', tone: 'g', value: '32', label: 'Trainers', up: '6%' },
]

const FEATURES = [
  { icon: 'userPlus', tone: 'g', title: 'Member Management', text: 'Add & manage gym members with ease.' },
  { icon: 'calendar', tone: 'r', title: 'Class Scheduling', text: 'Schedule and track fitness classes.' },
  { icon: 'card', tone: 'w', title: 'Payment Tracking', text: 'Manage memberships & payments securely.' },
  { icon: 'chart', tone: 'g', title: 'Detailed Reports', text: 'Get insights with powerful analytics.' },
]

export default function Dashboard() {
  return (
    <>
      <h2 className="sec-title" id="overview">
        Train With <b>Top Trainer</b>
      </h2>

      <div className="wrap">
        <div className="grid4">
          {STATS.map((s) => (
            <div key={s.label} className="card stat">
              <div className={'ic ' + s.tone}><Icon name={s.icon} /></div>
              <div>
                <b>{s.value}</b>
                <span>{s.label}</span>
                <em className="up">↑ {s.up}</em>
              </div>
              <svg className="spark" viewBox="0 0 90 40" style={{ stroke: COLOR[s.tone] }}>
                <path d="M0 34 C15 34 20 10 35 20 S55 4 62 18 80 6 90 4" />
              </svg>
            </div>
          ))}
        </div>

        <div className="grid4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card feat">
              <div className={'ic ' + f.tone}><Icon name={f.icon} /></div>
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="panels">
          <MembershipPanel />
          <RevenuePanel />
          <ActivityPanel />
        </div>
      </div>
    </>
  )
}
