import AttemptIndicator from './AttemptIndicator'
import GuessForm from './GuessForm'
import GuessHistory from './GuessHistory'
import PokemonSilhouette from './PokemonSilhouette'
import RoundResult from './RoundResult'
import StatusPanel from './StatusPanel'
import { useGame } from '../game/useGame'
import type { RoundConfig } from '../game/round'
import { formatDate } from '../formatDate'

function Game({ config, date = null }: { config: RoundConfig; date?: string | null }) {
  const { round, guess, setGuess, message, isSubmitting, submitGuess, startNewGame, giveUp, retry } = useGame(config, date)

  if (round.status === 'loading') {
    return <StatusPanel title="Preparing your round" loading />
  }

  if (!round.target) {
    return (
      <StatusPanel
        title="Unable to load the round"
        message={message}
        onRetry={retry}
      />
    )
  }

  const attempts = round.history.length
  const attemptLimit = round.config.attemptLimit

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 sm:gap-3">
      <section className="mx-auto flex max-h-104 min-h-0 w-full max-w-xl flex-2 flex-col rounded-2xl bg-slate-900 p-2.5 sm:p-4">
        {date && (
          <div className="mb-2 flex shrink-0 items-center justify-center gap-2 border-b border-slate-700 pb-2 text-slate-300 compact:mb-1.5 compact:pb-1.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 shrink-0 text-slate-400"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>

            <time
              dateTime={date}
              className="text-center text-sm font-medium leading-tight"
            >
              {formatDate(date, true)}
            </time>
          </div>
        )}

        {attemptLimit !== null && (
          <AttemptIndicator
            attempts={attempts}
            limit={attemptLimit}
          />
        )}

        {round.status === 'playing' ? (
          <>
            <PokemonSilhouette
              pokemon={round.target}
              revealed={false}
            />

            <GuessForm
              guess={guess}
              catalogue={round.config.generation.pokemon}
              onGuessChange={setGuess}
              onSubmit={(event) => {
                event.preventDefault()
                void submitGuess()
              }}
              onGiveUp={giveUp}
              disabled={isSubmitting}
            />

            {isSubmitting && (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2.5 text-sm text-slate-300"
              >
                <span
                  aria-hidden="true"
                  className="size-4 shrink-0 animate-spin rounded-full border-2 border-slate-600 border-t-blue-400 motion-reduce:animate-none"
                />

                Checking guess...
              </div>
            )}

            {message && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-200"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="mt-0.5 size-4 shrink-0"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4m0 4h.01" />
                </svg>

                <span className="min-w-0 wrap-anywhere">
                  {message}
                </span>
              </div>
            )}
          </>
        ) : (
          <RoundResult
            outcome={round.status}
            pokemon={round.target}
            attempts={attempts}
            onNewGame={config.mode === 'classic' ? startNewGame : undefined}
          />
        )}
      </section>

      <GuessHistory guessHistory={round.history} />
    </div>
  )
}

export default Game