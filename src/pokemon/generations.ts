import type { PokemonEntry } from './catalogue'

export type Generation = {
  id: number
  pokemon: readonly PokemonEntry[]
}

export const supportedGenerationIds = [1] as const

export function belongsToGeneration(id: number, generation: Generation): boolean {
  return generation.pokemon.some((pokemon) => pokemon.id === id)
}