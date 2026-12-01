import type { Pokemon } from '../pokemon/pokemon'
import { createRound, loadRound, submitRoundGuess, giveUpRound, roundOutcomes, type RoundConfig, type RoundOutcome, type RoundState } from '../game/round'
import { dailyRoundId, selectDailyTarget, utcDate } from '../game/daily'
import { dailyGenerationId, getGenerationScope, legacyGenerationId } from '../pokemon/generations'
import { legacyAttemptLimit } from '../game/config'

const legacyVersion = 1
const saveVersion = 2
const storagePrefix = 'chakadex'

export type SavedRound = {
  id: string
  date: string | null
  generationId: number
  attemptLimit: number | null
  target: Pokemon
  guesses: Pokemon[]
  status: 'playing' | RoundOutcome
}

export type CompletedRound = SavedRound & {
  status: RoundOutcome
  completedAt: string
}

type GameSave = {
  version: typeof saveVersion
  active: SavedRound | null
  results: CompletedRound[]
}

function storageKey(config: RoundConfig): string {
  return `${storagePrefix}:${config.mode}`
}

function emptySave(): GameSave {
  return {
    version: saveVersion,
    active: null,
    results: [],
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPokemon(value: unknown): value is Pokemon {
  return isRecord(value) &&
    typeof value.id === 'number' &&
    Number.isSafeInteger(value.id) &&
    value.id > 0 &&
    typeof value.name === 'string' &&
    value.name.length > 0 &&
    typeof value.image === 'string' &&
    value.image.startsWith('https://') &&
    typeof value.height === 'number' &&
    Number.isFinite(value.height) &&
    value.height >= 0 &&
    typeof value.weight === 'number' &&
    Number.isFinite(value.weight) &&
    value.weight >= 0 &&
    Array.isArray(value.types) &&
    value.types.length > 0 &&
    value.types.every((type) => typeof type === 'string')
}

function scopedConfig(config: RoundConfig, id: number, attemptLimit: number | null): RoundConfig {
  return {
    ...config,
    generation: getGenerationScope(config.generation, id),
    attemptLimit,
  }
}

export function restoreRound(config: RoundConfig, saved: SavedRound): RoundState | null {
  try {
    let round = loadRound(
      createRound(scopedConfig(config, saved.generationId, saved.attemptLimit)),
      saved.target,
    )

    for (const pokemon of saved.guesses) {
      const result = submitRoundGuess(round, pokemon)

      if (result.round === round) return null

      round = result.round
    }

    if (saved.status === 'gaveUp') {
      round = giveUpRound(round)
    }

    return round.status === saved.status ? round : null
  } catch {
    return null
  }
}

function parseRound(value: unknown, config: RoundConfig, legacy: boolean): SavedRound | null {
  if (!isRecord(value)) return null

  const generationId = legacy ? legacyGenerationId : value.generationId
  const attemptLimit = legacy ? legacyAttemptLimit : value.attemptLimit
  const { id, date, target, guesses, status } = value

  if (
    typeof id !== 'string' ||
    !id ||
    typeof generationId !== 'number' ||
    !Number.isSafeInteger(generationId) ||
    (attemptLimit !== null &&
      (typeof attemptLimit !== 'number' ||
        !Number.isSafeInteger(attemptLimit) ||
        attemptLimit < 1)) ||
    !isPokemon(target) ||
    !Array.isArray(guesses) ||
    !guesses.every(isPokemon) ||
    (status !== 'playing' && !roundOutcomes.some((outcome) => outcome === status))
  ) return null

  if (config.mode === 'daily') {
    if (
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      utcDate(new Date(date)) !== date ||
      id !== dailyRoundId(date) ||
      generationId !== dailyGenerationId(date)
    ) return null
  } else if (date !== null) {
    return null
  }

  const saved: SavedRound = {
    id,
    date: date as string | null,
    generationId,
    attemptLimit,
    target,
    guesses,
    status: status as SavedRound['status'],
  }

  const restored = restoreRound(config, saved)

  if (!restored) return null

  if (saved.date !== null && target.id !== selectDailyTarget(restored.config.generation, saved.date)) {
    return null
  }

  return saved
}

function parseCompleted(value: unknown, config: RoundConfig, legacy: boolean): CompletedRound | null {
  if (
    !isRecord(value) ||
    typeof value.completedAt !== 'string' ||
    !Number.isFinite(Date.parse(value.completedAt))
  ) return null

  const saved = parseRound(value, config, legacy)

  if (
    !saved ||
    saved.status === 'playing' ||
    (saved.date !== null && utcDate(new Date(value.completedAt)) !== saved.date)
  ) return null

  return {
    ...saved,
    status: saved.status,
    completedAt: value.completedAt,
  }
}

export function readGameSave(config: RoundConfig): GameSave {
  const current = localStorage.getItem(storageKey(config))
  const raw = current ?? localStorage.getItem(`${storageKey(config)}:${legacyGenerationId}`)

  if (!raw) return emptySave()

  let data: unknown

  try {
    data = JSON.parse(raw)
  } catch {
    return emptySave()
  }

  if (!isRecord(data)) return emptySave()

  const legacy = current === null && data.version === legacyVersion

  if (!legacy && data.version !== saveVersion) {
    throw new Error('Saved game format is not supported.')
  }

  const results = Array.isArray(data.results)
    ? data.results
        .map((value) => parseCompleted(value, config, legacy))
        .filter((value): value is CompletedRound => value !== null)
    : []

  const uniqueResults = [...new Map(results.map((result) => [result.id, result])).values()]
  const candidate = parseRound(data.active, config, legacy)

  const active = candidate?.status === 'playing' &&
    !uniqueResults.some((result) => result.id === candidate.id)
      ? candidate
      : null

  return {
    version: saveVersion,
    active,
    results: uniqueResults,
  }
}

export function resumeGame(config: RoundConfig, date: string | null) {
  const save = readGameSave(config)
  const last = save.results.at(-1)

  const saved = config.mode === 'daily'
    ? save.results.find((result) => result.date === date) ??
      (save.active?.date === date ? save.active : null)
    : save.active ?? last

  const restored = saved ? restoreRound(config, saved) : null
  const id = date === null ? config.generation.id : dailyGenerationId(date)

  return {
    round: restored ?? createRound(scopedConfig(config, id, config.attemptLimit)),
    id: restored && saved ? saved.id : null,
    previousId: last?.target.id,
  }
}

export function persistRound(config: RoundConfig, round: RoundState, id: string, date: string | null): void {
  if (!round.target) {
    throw new Error('Cannot save an unloaded round.')
  }

  const now = new Date()

  if (date !== null && date !== utcDate(now)) {
    throw new Error('This daily challenge has ended.')
  }

  const save = readGameSave(config)

  if (save.results.some((result) => result.id === id)) {
    throw new Error('This round is already completed.')
  }

  if (save.active && save.active.date === date && save.active.id !== id) {
    throw new Error('Another round is already active.')
  }

  const saved: SavedRound = {
    id,
    date,
    generationId: round.config.generation.id,
    attemptLimit: round.config.attemptLimit,
    target: round.target,
    guesses: round.history.map(({ pokemon }) => pokemon).reverse(),
    status: round.status,
  }

  if (saved.status === 'playing') {
    save.active = saved
  } else {
    save.active = null

    save.results.push({
      ...saved,
      status: saved.status,
      completedAt: now.toISOString(),
    })
  }

  localStorage.setItem(storageKey(config), JSON.stringify(save))
}