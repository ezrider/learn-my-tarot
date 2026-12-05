import { db } from '../src/db/db'

export async function resetDb(): Promise<void> {
  await db.open()
  await Promise.all(db.tables.map((t) => t.clear()))
}
