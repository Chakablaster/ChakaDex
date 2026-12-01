import type { GameMode } from '../game/round'
import type { CompletedRound } from '../storage/gameStorage'
import { previousUtcDate, utcDate } from '../game/daily'

export function calculateStatistics(results: readonly CompletedRound[], mode: GameMode, attemptLimit: number | null, today = utcDate()) {
  const ordered = [...results].sort((a, b) =>
    mode === 'daily'
      ? (a.date ?? '').localeCompare(b.date ?? '')
      : a.completedAt.localeCompare(b.completedAt),
  )

  const distributionLength = ordered.reduce(
    (max, result) => Math.max(max, result.attemptLimit ?? result.guesses.length),
    attemptLimit ?? 0,
  )

  const wins = ordered.filter((result) => result.status === 'won')

  let streak = 0
  let longestStreak = 0
  let previousDate: string | null = null

  for (const result of ordered) {
    if (
      mode === 'daily' &&
      previousDate &&
      result.date &&
      previousUtcDate(result.date) !== previousDate
    ) {
      streak = 0
    }

    streak = result.status === 'won' ? streak + 1 : 0
    longestStreak = Math.max(longestStreak, streak)
    previousDate = result.date
  }

  if (
    mode === 'daily' &&
    previousDate !== today &&
    previousDate !== previousUtcDate(today)
  ) {
    streak = 0
  }

  return {
    played: ordered.length,
    wins: wins.length,
    losses: ordered.filter((result) => result.status === 'lost').length,
    surrendered: ordered.filter((result) => result.status === 'gaveUp').length,
    winRate: ordered.length
      ? Math.round(wins.length / ordered.length * 100)
      : 0,
    currentStreak: streak,
    longestStreak,
    bestScore: wins.length
      ? Math.min(...wins.map((result) => result.guesses.length))
      : null,
    averageAttempts: wins.length
      ? wins.reduce((sum, result) => sum + result.guesses.length, 0) / wins.length
      : null,
    distribution: Array.from(
      { length: distributionLength },
      (_, index) => wins.filter((result) => result.guesses.length === index + 1).length,
    ),
  }
}