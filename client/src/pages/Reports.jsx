import PageHead from '../components/PageHead'
import useApi from '../useApi'
import { rupees } from '../data'

export default function Reports() {
  const { data, error } = useApi('/reports')

  return (
    <div className="page">
      <PageHead title="Reports" text="A quick look at how the gym is doing." />
      <div className="msg" role="alert">{error}</div>

      {data && (
        <>
          <div className="grid4">
            <div className="card sum"><span>Total members</span><b>{data.totals.members}</b></div>
            <div className="card sum"><span>Active members</span><b className="gtext">{data.membership.active}</b></div>
            <div className="card sum"><span>Expired members</span><b className="rtext">{data.membership.expired}</b></div>
            <div className="card sum"><span>Revenue collected</span><b>{rupees(data.revenue.collected)}</b></div>
          </div>

          <div className="panels">
            <div className="card">
              <div className="ph"><h3>Monthly revenue</h3></div>
              {data.monthlyRevenue.map((m) => {
                const top = Math.max(...data.monthlyRevenue.map((x) => x.amount))
                return (
                  <div key={m.month} className="attend">
                    <span>{m.month}</span>
                    <div className="bar"><i style={{ width: (m.amount / top) * 100 + '%' }} /></div>
                    <b style={{ width: 80 }}>{rupees(m.amount)}</b>
                  </div>
                )
              })}
            </div>

            <div className="card">
              <div className="ph"><h3>Class attendance</h3></div>
              {data.attendance.map((a) => (
                <div key={a.name} className="attend">
                  <span>{a.name}</span>
                  <div className="bar"><i style={{ width: a.percent + '%' }} /></div>
                  <b>{a.percent}%</b>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      {!data && !error && <p className="msg">Loading reports...</p>}
    </div>
  )
}
