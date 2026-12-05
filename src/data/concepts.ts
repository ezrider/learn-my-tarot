import { CARDS } from './cards'

export interface Concept {
  id: string
  name: string
  text: string
  cardIds: number[]
}

// Original wording for this app.
const TEXTS: [string, string, string][] = [
  ['ego', 'Ego', 'The center of conscious awareness, the part of you that says "I". It makes choices and holds a sense of identity, but it is only a small island in a much larger psyche. Much of the journey is the ego learning that it is not the whole story.'],
  ['persona', 'Persona', 'The mask we wear to meet the world: roles, manners, the face suited to work or family. It is necessary and useful, until we mistake the mask for who we are.'],
  ['shadow', 'Shadow', 'Everything in ourselves we do not want to see: traits we reject, deny or never developed. It is not only dark; the shadow often holds energy, talent and vitality we have pushed away. We usually meet it first in other people who irritate us.'],
  ['anima-animus', 'Anima and animus', 'The inner figure of the other sex in Jung\'s model: the anima in a man, the animus in a woman. Today many read it more broadly as the inner "other" who guides us toward what we have not yet lived, and who appears as a figure in dreams and art.'],
  ['self', 'Self', 'The center and the whole of the psyche, conscious and unconscious together. Where the ego is a small planet, the Self is the sun it circles. It shows up in images of wholeness: circles, mandalas, a divine child, a dancing figure.'],
  ['collective-unconscious', 'Collective unconscious', 'The deep layer of the psyche shared by all people, beneath our personal memories. It is the source of the recurring images found in myths, religions and dreams across cultures.'],
  ['archetype', 'Archetype', 'An inborn pattern of the psyche, like an instinct of the imagination. We never see an archetype directly; we see archetypal images, such as the Mother, the Hero or the Trickster, that take different forms in different cultures and lives. The tarot trumps are a gallery of such images.'],
  ['projection', 'Projection', 'Seeing our own unconscious contents in someone or something outside us. It happens automatically, not on purpose. Strong emotional reactions are its signature, and noticing them is a way to get to know ourselves. Working with tarot images uses projection on purpose.'],
  ['individuation', 'Individuation', 'The lifelong process of becoming who you really are: integrating what was unconscious and living from the Self rather than only from the ego. It is not perfection but wholeness, and it is never finished.'],
  ['compensation', 'Compensation', 'The way the unconscious balances a one-sided conscious attitude. If we lean too far one way, dreams, moods and "accidents" push back the other way. It is the psyche correcting its own course.'],
  ['active-imagination', 'Active imagination', 'Jung\'s method of meeting unconscious images while awake. You let an image come alive, watch what it does, and talk with it, taking its answers seriously without deciding them in advance. It is the practice at the heart of this app\'s writing sessions.'],
  ['four-functions', 'The four functions', 'Jung\'s four ways of taking in and judging experience: thinking, feeling, sensation and intuition. Each of us leans on one or two. The least developed, the inferior function, is clumsy and childlike, and also a doorway to the unconscious and to renewal.'],
  ['trickster', 'Trickster', 'The shape-shifting joker found in every mythology: clever, foolish, disruptive and creative. He breaks rules and upsets plans, and in doing so often opens the way to something new.'],
  ['great-mother', 'Great Mother', 'The archetype of the mother in its largest form: nature, the earth, the source of life and nourishment. It has a bright face that gives and protects and a dark face that holds on and devours.'],
  ['wise-old-man', 'Wise Old Man', 'The archetype of meaning and guidance: the teacher, sage, hermit or magician who appears when we are lost. He may speak for tradition or point us toward our own inner light.'],
  ['hero', 'Hero', 'The figure who leaves home, faces trials and returns changed. Psychologically, the hero is the growing ego on its journey, and the story of the trumps can be read as one hero\'s path toward the Self.'],
]

export const CONCEPTS: Concept[] = TEXTS.map(([id, name, text]) => ({
  id,
  name,
  text,
  cardIds: CARDS.filter((c) => c.conceptIds.includes(id)).map((c) => c.id),
}))

export function getConcept(id: string): Concept | undefined {
  return CONCEPTS.find((c) => c.id === id)
}

export const ACTIVE_IMAGINATION_GUIDE = [
  'Choose an image and give it your full attention. Let the busy, reasoning mind step back for a while; you are not trying to work out what the card means.',
  'Let the image move. Notice what the figure does, what it is wearing, where it seems to be going. If nothing happens at first, wait. Small details count.',
  'Enter the scene. Speak to the figure, ask what it wants or why it has come, and write down whatever answer arises, even if it surprises or annoys you. Do not script its replies.',
  'Take it seriously, without taking it literally. Treat the encounter as real psychological experience, and stay yourself in it: you can disagree, ask again, or say no.',
  'Afterward, come back to the everyday mind. Read what you wrote. What feels alive? What might it ask of you in ordinary life? Keep one line as a seed.',
  'If an image ever feels overwhelming, stop, ground yourself in the room around you, and return another day. This practice is for curiosity, not for pushing through distress.',
]
