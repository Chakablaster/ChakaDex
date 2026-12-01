import { useEffect, useRef, useState } from 'react'
import { getPokemon, getCataloguePokemon } from '../pokemon/pokeApi'
import { findPokemon, normalizePokemonName } from '../pokemon/catalogue'
import { createRound, loadRound, failRound, submitRoundGuess, giveUpRound, isRoundComplete, type RoundConfig, type RoundState } from './round'
import { selectRandomTarget } from './targetSelection'
import { dailyRoundId, selectDailyTarget, utcDate } from './daily'
import { persistRound, resumeGame } from '../storage/gameStorage'

function initialize(config: RoundConfig, date: string | null) {
  try {
    return {
      ...resumeGame(config, date),
      message: '',
    }
  } catch (error: unknown) {
    return {
      round: failRound(createRound(config)),
      id: null,
      previousId: undefined,
      message: error instanceof Error
        ? error.message
        : 'Unable to restore the game.',
    }
  }
}

export function useGame(config: RoundConfig, date: string | null = null) {
  const [initial] = useState(() => initialize(config, date))
  const [round, setRound] = useState(initial.round)
  const [guess, setGuess] = useState('')
  const [message, setMessage] = useState(initial.message)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const roundId = useRef(initial.id)
  const previousTarget = useRef(initial.previousId)
  const pendingGuess = useRef<symbol | null>(null)

  useEffect(() => {
    if (round.status !== 'loading') return

    let active = true

    async function loadTarget() {
      try {
        const id = date === null
          ? selectRandomTarget(round.config.generation, previousTarget.current)
          : selectDailyTarget(round.config.generation, date)

        const entry = round.config.generation.pokemon.find((pokemon) => pokemon.id === id)

        if (!entry) {
          throw new Error('Target is not available in this game.')
        }

        const pokemon = await getCataloguePokemon(entry)

        if (!active || (date !== null && date !== utcDate())) return

        const next = loadRound(round, pokemon)
        const key = date === null ? crypto.randomUUID() : dailyRoundId(date)

        persistRound(config, next, key, date)

        roundId.current = key
        setRound(next)
      } catch (error: unknown) {
        if (!active) return

        setMessage(error instanceof Error ? error.message : 'Failed to load Pokémon.')
        setRound(failRound(round))
      }
    }

    void loadTarget()

    return () => {
      active = false
    }
  }, [round, date, config])

  useEffect(() => () => {
    pendingGuess.current = null
  }, [])

  function commit(next: RoundState) {
    if (!roundId.current) {
      throw new Error('Round has not been initialized.')
    }

    persistRound(config, next, roundId.current, date)
    setRound(next)
  }

  function resetInput() {
    pendingGuess.current = null

    setGuess('')
    setMessage('')
    setIsSubmitting(false)
  }

  function retry() {
    const restored = initialize(config, date)

    resetInput()

    roundId.current = restored.id
    previousTarget.current = restored.previousId

    setMessage(restored.message)
    setRound(restored.round)
  }

  function startNewGame() {
    if (config.mode !== 'classic' || !isRoundComplete(round)) return

    previousTarget.current = round.target?.id
    roundId.current = null

    resetInput()
    setRound(createRound(config))
  }

  function giveUp() {
    if (round.status !== 'playing') return

    resetInput()

    try {
      commit(giveUpRound(round))
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : 'Unable to save the round.')
    }
  }

  async function submitGuess() {
    const name = normalizePokemonName(guess)

    if (round.status !== 'playing' || !name || pendingGuess.current !== null) return

    const requestId = Symbol()

    pendingGuess.current = requestId
    setIsSubmitting(true)
    setMessage('')

    try {
      const entry = findPokemon(round.config.generation.pokemon, name)
      const pokemon = entry ? await getCataloguePokemon(entry) : await getPokemon(name)

      if (
        pendingGuess.current !== requestId ||
        (date !== null && date !== utcDate())
      ) return

      const result = submitRoundGuess(round, pokemon)

      if (result.outcome === 'outside-generation') {
        setMessage('This Pokémon is not available in this game.')
      } else if (result.outcome === 'duplicate') {
        setMessage(`You already guessed ${pokemon.name}. Try another Pokémon.`)
        setGuess('')
      } else if (result.round !== round) {
        commit(result.round)
        setGuess('')
      }
    } catch (error: unknown) {
      if (pendingGuess.current === requestId) {
        setMessage(error instanceof Error ? error.message : 'Something went wrong.')
      }
    } finally {
      if (pendingGuess.current === requestId) {
        pendingGuess.current = null
        setIsSubmitting(false)
      }
    }
  }

  return {
    round,
    guess,
    setGuess,
    message,
    isSubmitting,
    submitGuess,
    startNewGame,
    giveUp,
    retry,
  }
}