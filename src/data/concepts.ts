export interface Concept {
  id: string
  name: string
  text: string
  cardIds: number[]
}

export const CONCEPTS: Concept[] = []

export function getConcept(id: string): Concept | undefined {
  return CONCEPTS.find((c) => c.id === id)
}
