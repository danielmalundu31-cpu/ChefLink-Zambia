import { join } from 'node:path'
import { mkdirSync, chmodSync, existsSync, renameSync, readdirSync, unlinkSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { dataDir } from './database.js'

// Only generated daily snapshots rotate. Manual backups and the live database remain intact.
export async function saveBackup(store, { folder = dataDir, day = new Date(), daily = false } = {}) {
  const dir = join(folder, 'backups')
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const timestamp = day.toISOString()
  const date = new Date(day.getTime() + 7200000).toISOString().slice(0, 10)
  const file = join(dir, (daily ? 'daily-' + date : 'manual-' + timestamp.replaceAll(':', '-')) + '.sqlite')
  if (daily && existsSync(file)) return file
  const temp = join(dir, '.' + randomUUID() + '.partial')
  try {
    await store.snapshot(temp)
    if (process.platform !== 'win32') chmodSync(temp, 0o600)
    renameSync(temp, file)
  } catch (error) {
    if (existsSync(temp)) unlinkSync(temp)
    throw error
  }
  if (daily) {
    const names = readdirSync(dir).filter(n => /^daily-\d{4}-\d{2}-\d{2}\.sqlite$/.test(n)).sort()
    for (const name of names.slice(0, -7)) unlinkSync(join(dir, name))
  }
  return file
}
export function schedule(store) {
  const run = () => saveBackup(store, { daily: true }).catch(e => console.error('Automatic database backup failed', e.code || e.name))
  run()
  const interval = setInterval(run, 60 * 60 * 1000)
  interval.unref()
  return () => clearInterval(interval)
}
