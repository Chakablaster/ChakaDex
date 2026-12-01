import { useState } from 'react'
import type { GameMode, RoundConfig } from '../game/round'
import { readGameSave, type CompletedRound } from '../storage/gameStorage'
import { calculateStatistics } from '../statistics/results'
import StatusPanel from '../components/StatusPanel'
import { formatDate } from '../formatDate'

type StatisticsProps = {
  classic: RoundConfig
  daily: RoundConfig
  date: string
}

const outcomeStyles = {
  won: {
    label: 'Won',
    tone: 'bg-emerald-500/10 text-emerald-300',
  },
  lost: {
    label: 'Lost',
    tone: 'bg-rose-500/10 text-rose-300',
  },
  gaveUp: {
    label: 'Surrendered',
    tone: 'bg-slate-700 text-slate-200',
  },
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
      <div className="grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1.5 compact:p-1">
        {(['classic', 'daily'] as const).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={mode === item}
            onClick={() => setMode(item)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold capitalize compact:py-1 ${
              mode === item
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-1.5 sm:gap-2">
        {metrics.map(([label, value]) => (
          <div
            key={label}
            className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 px-2 py-1.5 sm:px-3 sm:py-2 compact:py-1"
          >
            <p className="text-xs leading-tight text-slate-400 sm:text-sm">
              {label}
            </p>

            <p className="wrap-anywhere text-lg font-bold tabular-nums sm:text-2xl compact:text-base compact:leading-tight">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-900 p-2.5 sm:p-3 compact:p-2">
        <h2 className="mb-1.5 text-sm font-semibold compact:mb-1">
          Guess distribution
        </h2>

        <div className="space-y-1 compact:space-y-0.5">
          {stats.distribution.map((count, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-xs tabular-nums compact:leading-none"
            >
              <span className="w-4 text-slate-400">
                {index + 1}
              </span>

              <div
                aria-hidden="true"
                className="h-3 min-w-0 flex-1 overflow-hidden rounded bg-slate-800 compact:h-2.5"
              >
                <div
                  className="h-full rounded bg-blue-600"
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

      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-slate-800 bg-slate-900 p-2.5 sm:p-3 compact:p-2">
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
            <div className="flex min-h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 px-2 py-1 text-center">
              <p className="text-sm font-semibold">
                No completed games yet
              </p>

              <p className="mt-0.5 text-xs text-slate-400">
                Your completed {mode} rounds will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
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
                      className="block text-xs text-slate-400 sm:text-sm"
                    >
                      {formatDate(result.date ?? result.completedAt)}
                    </time>
                  </div>

                  <span className="shrink-0 text-xs tabular-nums text-slate-300 sm:text-sm">
                    {result.guesses.length}
                    {config.attemptLimit !== null ? `/${config.attemptLimit}` : ''}
                  </span>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${outcomeStyles[result.status].tone}`}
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