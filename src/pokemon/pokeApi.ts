import type { Pokemon } from './pokemon'
import type { Generation } from './generations'
import { normalizePokemonName } from './catalogue'

type PokeApiPokemon = {
  id: number
  name: string
  height: number
  weight: number
  types: { type: { name: string } }[]
  sprites: {
    other: {
      'official-artwork': { front_default: string | null }
    }
  }
}

type PokeApiGeneration = {
  id: number
  pokemon_species: { name: string; url: string }[]
}

const apiUrl = 'https://pokeapi.co/api/v2'
const pokemonCache = new Map<string, Pokemon>()
const pendingRequests = new Map<string, Promise<Pokemon>>()

async function fetchPokemon(key: string): Promise<Pokemon> {
  const response = await fetch(`${apiUrl}/pokemon/${encodeURIComponent(key)}`)

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? `Pokémon "${key}" could not be found`
        : 'Failed to retrieve Pokémon data.',
    )
  }

  const data: PokeApiPokemon = await response.json()
  const image = data.sprites.other['official-artwork'].front_default

  if (!image) {
    throw new Error(`No image found for ${data.name}`)
  }

  const pokemon: Pokemon = {
    id: data.id,
    name: data.name,
    image,
    types: data.types.map((entry) => entry.type.name),
    height: data.height,
    weight: data.weight,
  }

  pokemonCache.set(key, pokemon)
  pokemonCache.set(String(pokemon.id), pokemon)
  pokemonCache.set(pokemon.name, pokemon)

  return pokemon
}

export async function getPokemon(idOrName: number | string): Promise<Pokemon> {
  const key = normalizePokemonName(String(idOrName))
  const cached = pokemonCache.get(key)

  if (cached) return cached

  const pending = pendingRequests.get(key)

  if (pending) return pending

  const request = fetchPokemon(key)
  pendingRequests.set(key, request)

  try {
    return await request
  } finally {
    pendingRequests.delete(key)
  }
}

export async function getGeneration(id: number): Promise<Generation> {
  const response = await fetch(`${apiUrl}/generation/${id}/`)

  if (!response.ok) {
    throw new Error(`Failed to load Generation ${id}.`)
  }

  const data: PokeApiGeneration = await response.json()

  const pokemon = data.pokemon_species.map((species) => ({
    id: Number(new URL(species.url).pathname.split('/').filter(Boolean).at(-1)),
    name: species.name,
  }))

  if (data.id !== id || !pokemon.length || pokemon.some((entry) => !Number.isSafeInteger(entry.id) || entry.id < 1 || !entry.name)) {
    throw new Error('Invalid generation data.')
  }

  return {
    id: data.id,
    pokemon: [...new Map(pokemon.map((entry) => [entry.id, entry])).values()].sort((a, b) => a.id - b.id),
  }
}