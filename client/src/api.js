// Backend URL. Change it in a .env file: VITE_API_URL=https://your-backend.com
const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const USER_KEY = 'fine-fit-user'

// the login token is saved together with the user (see App.jsx)
function getToken() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))?.token
  } catch {
    return null
  }
}

// Guest (demo) mode: view only. Used by the pages to block changes before calling the server.
export const GUEST_MSG = 'Guest mode is view-only. Please log in or sign up to make any changes.'
export function isGuest() {
  try {
    return !!JSON.parse(localStorage.getItem(USER_KEY))?.guest
  } catch {
    return false
  }
}

// Sends a request, returns { ok, data }. Network errors are thrown.
async function request(method, path, body) {
  const token = getToken()
  const res = await fetch(API + path, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: 'Bearer ' + token }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))

  // token expired or not valid any more: go back to the login page
  if (res.status === 401 && token) {
    localStorage.removeItem(USER_KEY)
    window.location.reload()
  }
  return { ok: res.ok, data }
}

export const get = (path) => request('GET', path)
export const post = (path, body) => request('POST', path, body)
export const put = (path, body) => request('PUT', path, body)
export const del = (path) => request('DELETE', path)