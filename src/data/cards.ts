import { ARCHETYPES } from './archetypes'

export type Row = 1 | 2 | 3

export interface Card {
  id: number
  roman: string
  nameFr: string
  nameEn: string
  row: Row | null
  column: number | null
  image: string
  page: number
  archetype: string
  conceptIds: string[]
}

// [roman numeral as printed on Marseilles cards, French name, English name, Nichols chapter page]
const RAW: [string, string, string, number][] = [
  ['0', 'Le Mat', 'The Fool', 23],
  ['I', 'Le Bateleur', 'The Magician', 45],
  ['II', 'La Papesse', 'The Popess', 71],
  ['III', "L'Impératrice", 'The Empress', 87],
  ['IIII', "L'Empereur", 'The Emperor', 103],
  ['V', 'Le Pape', 'The Pope', 119],
  ['VI', "L'Amoureux", 'The Lover', 129],
  ['VII', 'Le Chariot', 'The Chariot', 139],
  ['VIII', 'La Justice', 'Justice', 153],
  ['VIIII', "L'Hermite", 'The Hermit', 165],
  ['X', 'La Roue de Fortune', 'The Wheel of Fortune', 179],
  ['XI', 'La Force', 'Strength', 201],
  ['XII', 'Le Pendu', 'The Hanged Man', 215],
  ['XIII', "L'Arcane sans nom", 'Death', 227],
  ['XIIII', 'Tempérance', 'Temperance', 249],
  ['XV', 'Le Diable', 'The Devil', 261],
  ['XVI', 'La Maison Dieu', 'The Tower', 283],
  ['XVII', "L'Étoile", 'The Star', 295],
  ['XVIII', 'La Lune', 'The Moon', 313],
  ['XVIIII', 'Le Soleil', 'The Sun', 327],
  ['XX', 'Le Jugement', 'Judgement', 337],
  ['XXI', 'Le Monde', 'The World', 349],
]

const base = import.meta.env.BASE_URL

export const CARDS: Card[] = RAW.map(([roman, nameFr, nameEn, page], id) => ({
  id,
  roman,
  nameFr,
  nameEn,
  row: id === 0 ? null : (Math.ceil(id / 7) as Row),
  column: id === 0 ? null : ((id - 1) % 7) + 1,
  image: `${base}cards/${String(id).padStart(2, '0')}.webp`,
  page,
  archetype: ARCHETYPES[id].text,
  conceptIds: ARCHETYPES[id].concepts,
}))
