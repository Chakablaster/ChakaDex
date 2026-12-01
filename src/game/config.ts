export const gameModes = ['classic', 'daily'] as const

export type GameMode = typeof gameModes[number]

export const legacyAttemptLimit = 5
export const attemptLimit = legacyAttemptLimit
export const clockTickMs = 1000

export const hintUnlockAttempts = {
  colour: 2,
  generation: 3,
} as const