import type { Pokemon } from '../pokemon/pokemon'
import { comparePokemon, type GuessResult } from '../pokemon/comparePokemon'
import { belongsToGeneration, type Generation } from '../pokemon/generations'
import type { GameMode } from './config'

export type { GameMode } from './config'

export const roundOutcomes = ['won', 'lost', 'gaveUp'] as const

export type RoundOutcome = typeof roundOutcomes[number]

export type RoundConfig = {
  mode: GameMode
  generation: Generation
  attemptLimit: number | null
}

type RoundBase = {
  config: RoundConfig
  history: GuessResult[]
}

export type RoundState = RoundBase & (
  | { status: 'loading' | 'error'; target: null }
  | { status: 'playing' | RoundOutcome; target: Pokemon }
)

export type GuessOutcome =
  | 'inactive'
  | 'outside-generation'
  | 'duplicate'
  | 'incorrect'
  | 'correct'
  | 'lost'

export function createRound(config: RoundConfig): RoundState {
  if (config.attemptLimit !== null && (!Number.isSafeInteger(config.attemptLimit) || config.attemptLimit < 1)) {
    throw new Error('Attempt limit must be a positive integer.')
  }

  return {
    config,
    status: 'loading',
    target: null,
    history: [],
  }
}

export function loadRound(round: RoundState, target: Pokemon): RoundState {
  if (round.status !== 'loading') return round

  if (!belongsToGeneration(target.id, round.config.generation)) {
    throw new Error('Target is outside the selected generation.')
  }

  return {
    ...round,
    status: 'playing',
    target,
  }
}

export function failRound(round: RoundState): RoundState {
  return round.status === 'loading'
    ? { ...round, status: 'error', target: null }
    : round
}

export function submitRoundGuess(round: RoundState, pokemon: Pokemon): { round: RoundState; outcome: GuessOutcome } {
  if (round.status !== 'playing') {
    return { round, outcome: 'inactive' }
  }

  if (!belongsToGeneration(pokemon.id, round.config.generation)) {
    return { round, outcome: 'outside-generation' }
  }

  if (round.history.some((entry) => entry.pokemon.id === pokemon.id)) {
    return { round, outcome: 'duplicate' }
  }

  const history = [
    {
      pokemon,
      comparison: comparePokemon(pokemon, round.target),
    },
    ...round.history,
  ]

  if (pokemon.id === round.target.id) {
    return {
      round: { ...round, history, status: 'won' },
      outcome: 'correct',
    }
  }

  if (round.config.attemptLimit !== null && history.length >= round.config.attemptLimit) {
    return {
      round: { ...round, history, status: 'lost' },
      outcome: 'lost',
    }
  }

  return {
    round: { ...round, history },
    outcome: 'incorrect',
  }
}

export function giveUpRound(round: RoundState): RoundState {
  return round.status === 'playing'
    ? { ...round, status: 'gaveUp' }
    : round
}

export function isRoundComplete(round: RoundState): boolean {
  return roundOutcomes.some((outcome) => outcome === round.status)
}