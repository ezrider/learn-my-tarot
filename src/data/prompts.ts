import type { Style } from '../db/types'

export interface BuiltInPrompt {
  id: string
  style: Style
  text: string
}

// Original wording; card-agnostic so any card can carry any prompt.
export const PROMPTS: BuiltInPrompt[] = [
  { id: 'poetry-1', style: 'poetry', text: 'Write the poem this figure would whisper to you if no one else were listening.' },
  { id: 'poetry-2', style: 'poetry', text: 'Choose one small detail in the image and let a poem grow from it.' },
  { id: 'poetry-3', style: 'poetry', text: 'Write as the figure, in the first person: "I am…"' },
  { id: 'poetry-4', style: 'poetry', text: 'What does this image sound like? Write a poem of sounds and weather.' },
  { id: 'poetry-5', style: 'poetry', text: 'Write a short poem that begins in the image and ends in your own kitchen.' },
  { id: 'poetry-6', style: 'poetry', text: 'Address the figure directly, as if writing it a letter in lines.' },
  { id: 'poetry-7', style: 'poetry', text: 'List what this figure carries, what it has left behind, and what it is looking for.' },
  { id: 'essay-1', style: 'essay', text: 'When has this figure shown up in your life, in a person, a place, or a version of yourself?' },
  { id: 'essay-2', style: 'essay', text: 'What does this image ask of a rational mind like yours? Argue with it, then let it answer.' },
  { id: 'essay-3', style: 'essay', text: 'Describe a time you were this figure without knowing it.' },
  { id: 'essay-4', style: 'essay', text: 'Where do you see this figure in the world today: in news, culture, work?' },
  { id: 'essay-5', style: 'essay', text: 'What would change if you gave this figure a little more room in your life?' },
  { id: 'essay-6', style: 'essay', text: 'Write about the strongest feeling this image stirs in you, and where that feeling comes from.' },
  { id: 'journal-1', style: 'journal', text: 'What does this image want from you today?' },
  { id: 'journal-2', style: 'journal', text: 'What do you notice first, and what do you notice last? Why might that be?' },
  { id: 'journal-3', style: 'journal', text: 'If this figure walked into your day tomorrow, where would you meet it?' },
  { id: 'journal-4', style: 'journal', text: 'What part of this image do you like least? Stay with that part for a while.' },
  { id: 'journal-5', style: 'journal', text: 'What is this figure afraid of? What are you afraid of right now?' },
  { id: 'journal-6', style: 'journal', text: 'Write without stopping for ten minutes, starting with: "Looking at this, I…"' },
]
