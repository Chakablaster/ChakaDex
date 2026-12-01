export type PokemonEntry = {
  id: number
  name: string
  generationId: number
  sprite: string
}

export function normalizePokemonName(value: string): string {
  return value.trim().toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .replace(/[.'’]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function searchKey(value: string): string {
  return normalizePokemonName(value).replace(/-/g, '')
}

export function searchPokemon(catalogue: readonly PokemonEntry[], query: string): PokemonEntry[] {
  const key = searchKey(query)

  if (!key) return []

  return catalogue.filter((pokemon) => searchKey(pokemon.name).includes(key))
}

export function findPokemon(catalogue: readonly PokemonEntry[], name: string): PokemonEntry | undefined {
  const normalized = normalizePokemonName(name)
  const exact = catalogue.find((pokemon) => pokemon.name === normalized)

  if (exact) return exact

  const key = searchKey(name)
  const matches = catalogue.filter((pokemon) => searchKey(pokemon.name) === key)

  return matches.length === 1 ? matches[0] : undefined
}