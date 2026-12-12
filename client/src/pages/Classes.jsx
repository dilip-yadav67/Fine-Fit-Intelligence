import PageHead from '../components/PageHead'
import useApi from '../useApi'

export default function Classes() {
  const { data, error } = useApi('/classes')

  return (
    <div className="page">
      <PageHead title="Classes" text="Today's schedule and how full each class is." />
      <div className="msg" role="alert">{error}</div>

      <div className="card flush">
        <table>
          <thead>
            <tr><th>Class</th><th>Trainer</th><th>Time</th><th>Seats</th></tr>
          </thead>
          <tbody>
            {(data || []).map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.trainer}</td>
                <td>{c.time}</td>
                <td>
                  <div className="seats">
                    <div className="bar"><i style={{ width: (c.booked / c.seats) * 100 + '%' }} /></div>
                    {c.booked}/{c.seats}
                  </div>
                </td>
              </tr>
            ))}
            {data && data.length === 0 && <tr><td colSpan="4">No classes scheduled.</td></tr>}
            {!data && !error && <tr><td colSpan="4">Loading classes...</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
