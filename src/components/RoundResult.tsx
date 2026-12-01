import { useEffect, useState } from 'react'
import { dailyCountdown } from '../game/daily'
import type { RoundOutcome } from '../game/round'
import type { Pokemon } from '../pokemon/pokemon'
import PokemonSilhouette from './PokemonSilhouette'

type RoundResultProps = {
  outcome: RoundOutcome
  pokemon: Pokemon
  attempts: number
  onNewGame?: () => void
}

const resultStyles = {
  won: {
    title: 'Pokémon guessed!',
    tone: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    icon: 'M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4ZM7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4',
  },
  lost: {
    title: 'No attempts remaining',
    tone: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    icon: 'M12 8v4M12 16h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  },
  gaveUp: {
    title: 'Round surrendered',
    tone: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    icon: 'M4 22V3M4 4c6-5 10 5 16 0v12c-6 5-10-5-16 0',
  },
}

function DailyCountdown() {
  const [remaining, setRemaining] = useState(dailyCountdown)

  useEffect(() => {
    const timer = window.setInterval(
      () => setRemaining(dailyCountdown()),
      1000,
    )

    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="w-full shrink-0 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2">
      <p className="text-sm text-slate-400">
        Next daily challenge
      </p>

      <p role="timer" className="text-lg font-bold tabular-nums text-blue-300">
        {remaining}
      </p>
    </div>
  )
}

function RoundResult({ outcome, pokemon, attempts, onNewGame }: RoundResultProps) {
  const result = resultStyles[outcome]

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col items-center gap-2 text-center sm:gap-3">
      <div
        role="status"
        className={`flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border px-3 py-2 ${result.tone}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 shrink-0 sm:size-6"
        >
          <path d={result.icon} />
        </svg>

        <h2 className="min-w-0 text-sm font-semibold sm:text-base">
          {result.title}
        </h2>
      </div>

      <PokemonSilhouette pokemon={pokemon} revealed={true} />

      <div className="min-w-0 shrink-0">
        <p className="text-sm text-slate-400">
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
          className="flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5 shrink-0"
          >
            <path d="M20 11a8 8 0 1 0-2.3 6M20 4v7h-7" />
          </svg>

          New Game
        </button>
      ) : (
        <DailyCountdown />
      )}
    </div>
  )
}

export default RoundResult