import type { Generation } from '../pokemon/generations'

export function selectRandomTarget(generation: Generation, previousId?: number): number {
  const candidates = generation.pokemon.length > 1
    ? generation.pokemon.filter((pokemon) => pokemon.id !== previousId)
    : generation.pokemon

  if (!candidates.length) {
    throw new Error('No Pokémon available in this generation.')
  }

  return candidates[Math.floor(Math.random() * candidates.length)].id
}