import type { GuessResult } from '../pokemon/comparePokemon'
import GuessResultCard from './GuessResultCard'

type GuessHistoryProps = {
  guessHistory: GuessResult[]
}

function GuessHistory({ guessHistory }: GuessHistoryProps) {
  if (!guessHistory.length) return null

  return (
    <section
      aria-label="Guess history"
      tabIndex={0}
      className="custom-scrollbar mx-auto min-h-0 w-full max-w-6xl flex-1 space-y-2 overflow-x-hidden overflow-y-auto overscroll-contain pr-1 sm:space-y-3"
    >
      {guessHistory.map((guessResult) => (
        <GuessResultCard
          key={guessResult.pokemon.id}
          guessResult={guessResult}
        />
      ))}
    </section>
  )
}

export default GuessHistory