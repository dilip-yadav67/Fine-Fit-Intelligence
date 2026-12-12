import PageHead from '../components/PageHead'
import useApi from '../useApi'
import { initials } from '../data'

export default function Trainers() {
  const { data, error } = useApi('/trainers')

  return (
    <div className="page">
      <PageHead title="Trainers" text="Meet the team who keep everyone on track." />
      <div className="msg" role="alert">{error}</div>

      <div className="grid4">
        {(data || []).map((t, i) => (
          <div key={t.id} className="card tcard">
            <span className={'mini big ' + 'grw'[i % 3]}>{initials(t.name)}</span>
            <h3>{t.name}</h3>
            <p>{t.speciality}</p>
            <small>{t.experience} yrs experience · {t.members} members</small>
          </div>
        ))}
      </div>
      {!data && !error && <p className="msg">Loading trainers...</p>}
    </div>
  )
}
