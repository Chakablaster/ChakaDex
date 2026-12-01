import AttemptIndicator from './AttemptIndicator'
import GuessForm from './GuessForm'
import GuessHistory from './GuessHistory'
import PokemonSilhouette from './PokemonSilhouette'
import RoundResult from './RoundResult'
import StatusPanel from './StatusPanel'
import { useGame } from '../game/useGame'
import type { RoundConfig } from '../game/round'
import { formatDate } from '../formatDate'
import Icon from './Icon'
import Hints from './Hints'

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
      <section
        data-game-card
        className="mx-auto flex max-h-104 min-h-0 w-full max-w-xl flex-2 flex-col rounded-2xl bg-surface p-2.5 sm:p-4"
      >
        {date && (
          <div className="mb-2 flex shrink-0 items-center justify-center gap-2 border-b border-line pb-2 text-secondary compact:mb-1.5 compact:pb-1.5">
            <Icon name="calendar" className="size-4 shrink-0 text-muted" />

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

            <Hints
              key={round.target.id}
              pokemonId={round.target.id}
              incorrectGuesses={attempts}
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
                className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-field/60 px-3 py-2.5 text-sm text-secondary"
              >
                <span
                  aria-hidden="true"
                  className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-accent motion-reduce:animate-none"
                />

                Checking guess...
              </div>
            )}

            {message && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm text-danger-text"
              >
                <Icon name="alert" className="mt-0.5 size-4 shrink-0" />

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