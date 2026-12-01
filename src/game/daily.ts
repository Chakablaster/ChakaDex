import type { Generation } from '../pokemon/generations'

const millisecondsPerSecond = 1000
const minuteSeconds = 60
const hourSeconds = 60 * minuteSeconds
const dayMs = 24 * hourSeconds * millisecondsPerSecond

export function dailyRoundId(date: string): string {
  return `daily:${date}`
}

export function utcDate(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export function previousUtcDate(date: string): string {
  return utcDate(new Date(Date.parse(`${date}T00:00:00Z`) - dayMs))
}

export function selectDailyTarget(generation: Generation, date: string): number {
  const ids = generation.pokemon.map(({ id }) => id).sort((a, b) => a - b)

  if (!ids.length) {
    throw new Error('No Pokémon available.')
  }

  let hash = 2166136261

  for (const character of `${generation.id}:${date}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
  }

  return ids[(hash >>> 0) % ids.length]!
}

export function dailyCountdown(now = new Date()): string {
  const next = Date.parse(`${utcDate(now)}T00:00:00Z`) + dayMs
  const seconds = Math.max(0, Math.ceil((next - now.getTime()) / millisecondsPerSecond))

  return [
    Math.floor(seconds / hourSeconds),
    Math.floor(seconds / minuteSeconds) % minuteSeconds,
    seconds % minuteSeconds,
  ].map((value) => String(value).padStart(2, '0')).join(':')
}