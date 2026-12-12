import { get, post, del } from './api'

// Members live on the backend (server/). Each function returns { ok, data }.
export const loadMembers = () => get('/members')
export const addMember = (member) => post('/members', member)
export const removeMember = (phone) => del('/members/' + encodeURIComponent(phone))
