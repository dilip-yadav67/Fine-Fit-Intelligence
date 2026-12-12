import fs from 'node:fs'
import path from 'node:path'
import { DATA_DIR } from './config.js'
import { MEMBERS, TRAINERS, CLASSES, PAYMENTS, MONTHLY_REVENUE } from './seed.js'

// The whole database is one JSON file (data/db.json). Simple, no installation needed,
// and fine for one gym. To use MongoDB / MySQL later, only this file has to change.
const FILE = path.join(DATA_DIR, 'db.json')

function fresh() {
  return {
    nextId: 1,
    users: [],
    members: MEMBERS.map((m) => ({ ...m })),
    trainers: TRAINERS.map((t, i) => ({ id: i + 1, ...t })),
    classes: CLASSES.map((c, i) => ({ id: i + 1, ...c })),
    payments: PAYMENTS.map((p, i) => ({ id: i + 1, ...p })),
    monthlyRevenue: MONTHLY_REVENUE,
  }
}

function open() {
  try {
    return { ...fresh(), ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }
  } catch (err) {
    if (err.code !== 'ENOENT') {
      // broken file: keep a copy instead of overwriting it
      fs.renameSync(FILE, `${FILE}.broken-${Date.now()}`)
    }
    const db = fresh()
    save(db)
    return db
  }
}

// write to a temp file first, then rename, so a crash can never leave half a file
function save(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const tmp = FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2))
  fs.renameSync(tmp, FILE)
}

export const db = open()
export const commit = () => save(db)
export const newId = () => db.nextId++
