import type { Pokemon } from './pokemon'
import { supportedGenerationIds, maxGenerationId, type Generation } from './generations'
import { normalizePokemonName, type PokemonEntry } from './catalogue'

type PokeApiPokemon = {
  id: number
  name: string
  is_default: boolean
  species: {
    name: string
    url: string
  }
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

type PokeApiSpecies = {
  id: number
  color: { name: string }
  generation: { name: string }
}

export type PokemonHints = {
  colour: string
  generation: string
}

const apiUrl = 'https://pokeapi.co/api/v2'
const spriteBaseUrl = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

const pokemonCache = new Map<string, Pokemon>()
const pendingRequests = new Map<string, Promise<Pokemon>>()
const hintRequests = new Map<number, Promise<PokemonHints>>()

let supportedCatalogue: Promise<Generation> | undefined

function resourceId(url: string): number {
  return Number(new URL(url).pathname.split('/').filter(Boolean).at(-1))
}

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

  if (!data.is_default) {
    throw new Error('This Pokémon is not available in this game.')
  }

  if (resourceId(data.species.url) !== data.id) {
    throw new Error('Pokémon identity could not be verified.')
  }

  const image = data.sprites.other['official-artwork'].front_default

  if (!image) {
    throw new Error(`No image found for ${data.name}`)
  }

  const pokemon: Pokemon = {
    id: data.id,
    name: data.species.name,
    image,
    types: data.types.map((entry) => entry.type.name),
    height: data.height,
    weight: data.weight,
  }

  pokemonCache.set(key, pokemon)
  pokemonCache.set(String(pokemon.id), pokemon)
  pokemonCache.set(data.name, pokemon)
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

  const pokemon = data.pokemon_species.map((species) => {
    const speciesId = resourceId(species.url)

    return {
      id: speciesId,
      name: species.name,
      generationId: id,
      sprite: `${spriteBaseUrl}/${speciesId}.png`,
    }
  })

  if (
    data.id !== id ||
    !pokemon.length ||
    pokemon.some((entry) => !Number.isSafeInteger(entry.id) || entry.id < 1 || !entry.name)
  ) {
    throw new Error('Invalid generation data.')
  }

  return {
    id: data.id,
    pokemon: pokemon.sort((a, b) => a.id - b.id),
  }
}

async function loadSupportedGeneration(): Promise<Generation> {
  const generations = await Promise.all(supportedGenerationIds.map(getGeneration))

  const pokemon = generations
    .flatMap((generation) => generation.pokemon)
    .sort((a, b) => a.id - b.id)

  if (new Set(pokemon.map((entry) => entry.id)).size !== pokemon.length) {
    throw new Error('Invalid combined Pokémon catalogue.')
  }

  return {
    id: maxGenerationId,
    pokemon,
  }
}

export function getSupportedGeneration(): Promise<Generation> {
  if (!supportedCatalogue) {
    supportedCatalogue = loadSupportedGeneration().catch((error: unknown) => {
      supportedCatalogue = undefined
      throw error
    })
  }

  return supportedCatalogue
}

export async function getCataloguePokemon(entry: PokemonEntry): Promise<Pokemon> {
  const pokemon = await getPokemon(entry.id)

  if (pokemon.id !== entry.id || pokemon.name !== entry.name) {
    throw new Error('Pokémon identity could not be verified.')
  }

  return pokemon
}

async function fetchPokemonHints(id: number): Promise<PokemonHints> {
  const response = await fetch(`${apiUrl}/pokemon-species/${id}/`)

  if (!response.ok) {
    throw new Error('Failed to load Pokémon hints.')
  }

  const data: PokeApiSpecies = await response.json()
  const colour = data.color?.name
  const generation = data.generation?.name

  if (data.id !== id || typeof colour !== 'string' || !colour.trim() || typeof generation !== 'string' || !/^generation-[ivxlcdm]+$/.test(generation)) {
    throw new Error('Invalid Pokémon hint data.')
  }

  return {
    colour,
    generation: generation.slice('generation-'.length).toUpperCase(),
  }
}

export function getPokemonHints(id: number): Promise<PokemonHints> {
  const cached = hintRequests.get(id)

  if (cached) return cached

  const request = fetchPokemonHints(id).catch((error: unknown) => {
    hintRequests.delete(id)
    throw error
  })

  hintRequests.set(id, request)

  return request
}