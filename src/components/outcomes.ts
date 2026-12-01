import type { RoundOutcome } from '../game/round'
import type { IconName } from './Icon'

type OutcomePresentation = {
  label: string
  title: string
  tone: string
  icon: IconName
}

export const outcomeStyles: Record<RoundOutcome, OutcomePresentation> = {
  won: {
    label: 'Won',
    title: 'Pokémon guessed!',
    tone: 'border-success/30 bg-success/10 text-success',
    icon: 'trophy',
  },
  lost: {
    label: 'Lost',
    title: 'No attempts remaining',
    tone: 'border-danger/30 bg-danger/10 text-danger-text',
    icon: 'alert',
  },
  gaveUp: {
    label: 'Surrendered',
    title: 'Round surrendered',
    tone: 'border-danger/30 bg-danger/10 text-danger-text',
    icon: 'flag',
  },
}