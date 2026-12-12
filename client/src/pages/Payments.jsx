import PageHead from '../components/PageHead'
import useApi from '../useApi'
import { STATUS_TONE, rupees } from '../data'

export default function Payments() {
  const { data, error } = useApi('/payments')
  const s = data?.summary

  return (
    <div className="page">
      <PageHead title="Payments" text="Money received, waiting and failed." />
      <div className="msg" role="alert">{error}</div>

      <div className="grid4">
        <div className="card sum"><span>Collected</span><b className="gtext">{s ? rupees(s.collected) : '–'}</b></div>
        <div className="card sum"><span>Pending</span><b>{s ? rupees(s.pending) : '–'}</b></div>
        <div className="card sum"><span>Failed</span><b className="rtext">{s ? rupees(s.failed) : '–'}</b></div>
      </div>

      <div className="card flush">
        <table>
          <thead>
            <tr><th>Member</th><th>Amount</th><th>Date</th><th>Method</th><th>Status</th></tr>
          </thead>
          <tbody>
            {(data?.items || []).map((p) => (
              <tr key={p.id}>
                <td>{p.member}</td>
                <td>{rupees(p.amount)}</td>
                <td>{p.date}</td>
                <td>{p.method}</td>
                <td><span className={'badge ' + STATUS_TONE[p.status]}>{p.status}</span></td>
              </tr>
            ))}
            {data && data.items.length === 0 && <tr><td colSpan="5">No payments yet.</td></tr>}
            {!data && !error && <tr><td colSpan="5">Loading payments...</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
