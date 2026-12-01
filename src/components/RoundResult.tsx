import { useEffect, useState } from 'react'
import { dailyCountdown } from '../game/daily'
import type { RoundOutcome } from '../game/round'
import type { Pokemon } from '../pokemon/pokemon'
import PokemonSilhouette from './PokemonSilhouette'
import { clockTickMs } from '../game/config'
import { outcomeStyles } from './outcomes'
import Icon from './Icon'

type RoundResultProps = {
  outcome: RoundOutcome
  pokemon: Pokemon
  attempts: number
  onNewGame?: () => void
}

function DailyCountdown() {
  const [remaining, setRemaining] = useState(dailyCountdown)

  useEffect(() => {
    const timer = window.setInterval(
      () => setRemaining(dailyCountdown()),
      clockTickMs,
    )

    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="w-full shrink-0 rounded-xl border border-line bg-field px-3 py-2">
      <p className="text-sm text-muted">
        Next daily challenge
      </p>

      <p role="timer" className="text-lg font-bold tabular-nums text-accent-text">
        {remaining}
      </p>
    </div>
  )
}

function RoundResult({ outcome, pokemon, attempts, onNewGame }: RoundResultProps) {
  const result = outcomeStyles[outcome]

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col items-center gap-2 text-center sm:gap-3">
      <div
        role="status"
        className={`flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border px-3 py-2 ${result.tone}`}
      >
        <Icon name={result.icon} className="size-5 shrink-0 sm:size-6" />

        <h2 className="min-w-0 text-sm font-semibold sm:text-base">
          {result.title}
        </h2>
      </div>

      <PokemonSilhouette pokemon={pokemon} revealed={true} />

      <div className="min-w-0 shrink-0">
        <p className="text-sm text-muted">
          {outcome === 'won'
            ? `Guessed in ${attempts} ${attempts === 1 ? 'attempt' : 'attempts'}`
            : 'The Pokémon was'}
        </p>

        <h3 className="text-xl font-bold capitalize wrap-anywhere sm:text-2xl">
          {pokemon.name}
        </h3>
      </div>

      {onNewGame ? (
        <button
          type="button"
          onClick={onNewGame}
          className="flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 font-semibold text-primary transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Icon name="refresh" className="size-5 shrink-0" />

          New Game
        </button>
      ) : (
        <DailyCountdown />
      )}
    </div>
  )
}

export default RoundResult