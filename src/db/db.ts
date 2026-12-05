import Dexie, { type EntityTable } from 'dexie'
import type { CardNotes, Meta, OwnerPrompt, RecallItem, Seed, Session, TriadNotes } from './types'

export const db = new Dexie('jungian-tarot') as Dexie & {
  sessions: EntityTable<Session, 'id'>
  seeds: EntityTable<Seed, 'id'>
  cardNotes: EntityTable<CardNotes, 'cardId'>
  triadNotes: EntityTable<TriadNotes, 'column'>
  prompts: EntityTable<OwnerPrompt, 'id'>
  recall: EntityTable<RecallItem, 'key'>
  meta: EntityTable<Meta, 'key'>
}

db.version(1).stores({
  sessions: 'id, cardId, style, updatedAt, status',
  seeds: 'id, sessionId, cardId, updatedAt',
  cardNotes: 'cardId',
  triadNotes: 'column',
  prompts: 'id',
  recall: 'key',
  meta: 'key',
})
