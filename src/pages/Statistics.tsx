import { useState } from 'react'
import type { GameMode, RoundConfig } from '../game/round'
import { readGameSave, type CompletedRound } from '../storage/gameStorage'
import { calculateStatistics } from '../statistics/results'
import StatusPanel from '../components/StatusPanel'
import { formatDate } from '../formatDate'
import { gameModes } from '../game/config'
import { routes } from '../routes'
import { outcomeStyles } from '../components/outcomes'

type StatisticsProps = {
  classic: RoundConfig
  daily: RoundConfig
  date: string
}

function Statistics({ classic, daily, date }: StatisticsProps) {
  const [mode, setMode] = useState<GameMode>('classic')
  const config = mode === 'classic' ? classic : daily

  let results: CompletedRound[]

  try {
    results = readGameSave(config).results
  } catch (error: unknown) {
    return (
      <StatusPanel
        title="Unable to load statistics"
        message={error instanceof Error ? error.message : 'Saved results could not be read.'}
      />
    )
  }

  const stats = calculateStatistics(results, mode, config.attemptLimit, date)

  const metrics = [
    ['Played', stats.played],
    ['Won', stats.wins],
    ['Lost', stats.losses],
    ['Surrendered', stats.surrendered],
    ['Win rate', `${stats.winRate}%`],
    ['Current streak', stats.currentStreak],
    ['Longest streak', stats.longestStreak],
    ['Best score', stats.bestScore ?? '—'],
    ['Average attempts', stats.averageAttempts?.toFixed(1) ?? '—'],
  ]

  const max = Math.max(1, ...stats.distribution)

  return (
    <section className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-2 sm:gap-3 compact:gap-1.5">
      <div className="flex shrink-0 gap-1.5 rounded-xl border border-line bg-surface p-1.5 compact:p-1">
        {gameModes.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={mode === item}
            onClick={() => setMode(item)}
            className={`min-w-0 flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold capitalize compact:py-1 ${
              mode === item
                ? 'bg-accent text-primary'
                : 'text-muted hover:bg-field'
            }`}
          >
            {routes[item].label}
          </button>
        ))}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-1.5 sm:gap-2">
        {metrics.map(([label, value]) => (
          <div
            key={label}
            className="min-w-0 rounded-xl border border-line bg-surface px-2 py-1.5 sm:px-3 sm:py-2 compact:py-1"
          >
            <p className="text-xs leading-tight text-muted sm:text-sm">
              {label}
            </p>

            <p className="wrap-anywhere text-lg font-bold tabular-nums sm:text-2xl compact:text-base compact:leading-tight">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="shrink-0 rounded-xl border border-line bg-surface p-2.5 sm:p-3 compact:p-2">
        <h2 className="mb-1.5 text-sm font-semibold compact:mb-1">
          Guess distribution
        </h2>

        <div className="space-y-1 compact:space-y-0.5">
          {stats.distribution.map((count, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-xs tabular-nums compact:leading-none"
            >
              <span className="w-4 text-muted">
                {index + 1}
              </span>

              <div
                aria-hidden="true"
                className="h-3 min-w-0 flex-1 compact:h-2.5 overflow-hidden rounded bg-field"
              >
                <div
                  className="h-full rounded bg-accent"
                  style={{ width: `${count / max * 100}%` }}
                />
              </div>

              <span className="w-8 text-right">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-line bg-surface p-2.5 sm:p-3 compact:p-2">
        <h2 className="mb-1.5 shrink-0 text-sm font-semibold">
          Game history
        </h2>

        <div
          role="region"
          aria-label="Game history entries"
          tabIndex={0}
          className="custom-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pr-1"
        >
          {!results.length ? (
            <div className="flex min-h-full flex-col items-center justify-center rounded-lg border border-dashed border-line px-2 py-1 text-center">
              <p className="text-sm font-semibold">
                No completed games yet
              </p>

              <p className="mt-0.5 text-xs text-muted">
                Your completed {mode} rounds will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {[...results].reverse().map((result) => (
                <div
                  key={result.id}
                  className="flex min-w-0 items-center gap-2 py-1.5 sm:gap-3"
                >
                  <img
                    src={result.target.image}
                    alt=""
                    loading="lazy"
                    className="size-9 shrink-0 object-contain sm:size-12"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="wrap-anywhere text-sm font-semibold capitalize">
                      {result.target.name}
                    </p>

                    <time
                      dateTime={result.date ?? result.completedAt}
                      className="block text-xs text-muted sm:text-sm"
                    >
                      {formatDate(result.date ?? result.completedAt)}
                    </time>
                  </div>

                  <span className="shrink-0 text-xs tabular-nums text-secondary sm:text-sm">
                    {result.guesses.length}
                    {result.attemptLimit !== null ? `/${result.attemptLimit}` : ''}
                  </span>

                  <span
                    className={`shrink-0 rounded-full border px-2 py-1 text-xs font-medium ${outcomeStyles[result.status].tone}`}
                  >
                    {outcomeStyles[result.status].label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Statistics