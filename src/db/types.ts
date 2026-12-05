export type Style = 'poetry' | 'essay' | 'journal'
export type SessionStep = 'choose' | 'sit' | 'freewrite' | 'dialogue' | 'reveal' | 'seed' | 'done'

export interface DialogueTurn {
  speaker: 'me' | 'figure'
  text: string
}

export interface Session {
  id: string
  cardId: number
  style: Style
  promptId: string
  step: SessionStep
  status: 'in-progress' | 'complete'
  freewrite: string
  dialogue: DialogueTurn[]
  reflection: string
  draftSeed?: string
  createdAt: number
  updatedAt: number
}

export interface Seed {
  id: string
  sessionId: string
  cardId: number
  text: string
  used: boolean
  createdAt: number
  updatedAt: number
}

export interface CardNotes {
  cardId: number
  beat: string
  updatedAt: number
}

export interface TriadNotes {
  column: number
  text: string
  updatedAt: number
}

export interface OwnerPrompt {
  id: string
  style: Style
  text: string
  updatedAt: number
}

export interface RecallItem {
  key: string
  box: 1 | 2 | 3 | 4 | 5
  due: number
  updatedAt: number
}

export type MetaKey = 'lastExportAt' | 'firstUseAt' | 'reminderDismissedAt'

export interface Meta {
  key: MetaKey
  value: number
}
