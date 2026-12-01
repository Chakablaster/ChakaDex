import type { PokemonEntry } from './catalogue'

type CatalogueRevision = {
  effectiveDate: string | null
  maxGenerationId: number
}

const catalogueRevisions: readonly CatalogueRevision[] = [
  { effectiveDate: null, maxGenerationId: 1 },
  { effectiveDate: '2026-12-02', maxGenerationId: 5 },
]

export type Generation = {
  id: number
  pokemon: readonly PokemonEntry[]
}

export const legacyGenerationId = catalogueRevisions[0]!.maxGenerationId
export const maxGenerationId = catalogueRevisions.at(-1)!.maxGenerationId
export const supportedGenerationIds = Array.from({ length: maxGenerationId }, (_, index) => index + 1)

export function dailyGenerationId(date: string): number {
  return catalogueRevisions.reduce(
    (id, revision) => revision.effectiveDate === null || revision.effectiveDate <= date
      ? revision.maxGenerationId
      : id,
    legacyGenerationId,
  )
}

export function getGenerationScope(catalogue: Generation, id: number): Generation {
  if (!supportedGenerationIds.includes(id) || id > catalogue.id) {
    throw new Error('Unsupported catalogue scope.')
  }

  if (id === catalogue.id) return catalogue

  const pokemon = catalogue.pokemon.filter((entry) => entry.generationId <= id)

  if (!pokemon.length) {
    throw new Error('Catalogue scope is empty.')
  }

  return { id, pokemon }
}

export function belongsToGeneration(id: number, generation: Generation): boolean {
  return generation.pokemon.some((pokemon) => pokemon.id === id)
}