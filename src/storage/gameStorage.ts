import type { Pokemon } from '../pokemon/pokemon'
import { createRound, loadRound, submitRoundGuess, giveUpRound, type RoundConfig, type RoundOutcome, type RoundState } from '../game/round'
import { selectDailyTarget, utcDate } from '../game/daily'

export type SavedRound = {
  id: string
  date: string | null
  target: Pokemon
  guesses: Pokemon[]
  status: 'playing' | RoundOutcome
}

export type CompletedRound = SavedRound & {
  status: RoundOutcome
  completedAt: string
}

type GameSave = {
  version: 1
  active: SavedRound | null
  results: CompletedRound[]
}

function storageKey(config: RoundConfig): string {
  return `chakadex:${config.mode}:${config.generation.id}`
}

function emptySave(): GameSave {
  return { version: 1, active: null, results: [] }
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

export function restoreRound(config: RoundConfig, saved: SavedRound): RoundState | null {
  try {
    let round = loadRound(createRound(config), saved.target)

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

function isSavedRound(value: unknown, config: RoundConfig): value is SavedRound {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    !value.id ||
    !isPokemon(value.target) ||
    !Array.isArray(value.guesses) ||
    !value.guesses.every(isPokemon) ||
    (value.status !== 'playing' &&
      value.status !== 'won' &&
      value.status !== 'lost' &&
      value.status !== 'gaveUp')
  ) return false

  if (config.mode === 'daily') {
    if (
      typeof value.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
      !Number.isFinite(Date.parse(value.date)) ||
      utcDate(new Date(value.date)) !== value.date ||
      value.id !== `daily:${value.date}` ||
      value.target.id !== selectDailyTarget(config.generation, value.date)
    ) return false
  } else if (value.date !== null) {
    return false
  }

  return restoreRound(config, value as SavedRound) !== null
}

function isCompletedRound(value: unknown, config: RoundConfig): value is CompletedRound {
  if (!isRecord(value) || typeof value.completedAt !== 'string') return false

  const completedAt = value.completedAt

  return isSavedRound(value, config) &&
    value.status !== 'playing' &&
    Number.isFinite(Date.parse(completedAt)) &&
    (value.date === null || utcDate(new Date(completedAt)) === value.date)
}

export function readGameSave(config: RoundConfig): GameSave {
  const raw = localStorage.getItem(storageKey(config))

  if (!raw) return emptySave()

  let data: unknown

  try {
    data = JSON.parse(raw)
  } catch {
    return emptySave()
  }

  if (!isRecord(data)) return emptySave()

  if (data.version !== 1) {
    throw new Error('Saved game format is not supported.')
  }

  const results = Array.isArray(data.results)
    ? data.results.filter((value): value is CompletedRound => isCompletedRound(value, config))
    : []

  const uniqueResults = [...new Map(results.map((result) => [result.id, result])).values()]

  const candidate = data.active

  const active = isSavedRound(candidate, config) &&
    candidate.status === 'playing' &&
    !uniqueResults.some((result) => result.id === candidate.id)
      ? candidate
      : null

  return { version: 1, active, results: uniqueResults }
}

export function resumeGame(config: RoundConfig, date: string | null) {
  const save = readGameSave(config)
  const last = save.results.at(-1)

  const saved = config.mode === 'daily'
    ? save.results.find((result) => result.date === date) ??
      (save.active?.date === date ? save.active : null)
    : save.active ?? last

  return {
    round: saved
      ? restoreRound(config, saved) ?? createRound(config)
      : createRound(config),
    id: saved?.id ?? null,
    previousId: last?.target.id,
  }
}

export function persistRound(round: RoundState, id: string, date: string | null): void {
  if (!round.target) {
    throw new Error('Cannot save an unloaded round.')
  }

  const now = new Date()

  if (date !== null && date !== utcDate(now)) {
    throw new Error('This daily challenge has ended.')
  }

  const save = readGameSave(round.config)

  if (save.results.some((result) => result.id === id)) {
    throw new Error('This round is already completed.')
  }

  if (save.active && save.active.date === date && save.active.id !== id) {
    throw new Error('Another round is already active.')
  }

  const saved: SavedRound = {
    id,
    date,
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

  localStorage.setItem(storageKey(round.config), JSON.stringify(save))
}