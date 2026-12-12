import { useEffect, useState } from 'react'
import { get } from './api'

// Loads data from the backend: const { data, error } = useApi('/trainers')
// data is null while loading.
export default function useApi(path) {
  const [state, setState] = useState({ data: null, error: '' })

  useEffect(() => {
    let alive = true
    get(path)
      .then(({ ok, data }) => {
        if (alive) setState(ok ? { data, error: '' } : { data: null, error: data.message || 'Something went wrong.' })
      })
      .catch(() => {
        if (alive) setState({ data: null, error: 'Cannot reach the server. Check that the backend is running.' })
      })
    return () => {
      alive = false
    }
  }, [path])

  return state
}
