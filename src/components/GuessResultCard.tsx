import type { NumberComparison, TypeComparison, GuessResult } from '../pokemon/comparePokemon'
import Icon, { type IconName } from './Icon'

type GuessResultCardProps = {
  guessResult: GuessResult
}

type StatTileProps = {
  label: string
  value: string
  icon: IconName
  tone: string
}

function formatDexNumber(id: number) {
  return `#${id.toString().padStart(3, '0')}`
}

function getNumberValue(comparison: NumberComparison, label: 'dex' | 'height' | 'weight') {
  if (comparison === 'match') return 'Match'

  if (label === 'height') {
    return comparison === 'higher' ? 'Taller' : 'Shorter'
  }

  if (label === 'weight') {
    return comparison === 'higher' ? 'Heavier' : 'Lighter'
  }

  return comparison === 'higher' ? 'Higher' : 'Lower'
}

function getTypeValue(comparison: TypeComparison) {
  return comparison === 'match'
    ? 'Match'
    : comparison === 'partial' ? 'Partial' : 'Miss'
}

function getNumberIcon(comparison: NumberComparison): IconName {
  return comparison === 'match'
    ? 'check'
    : comparison === 'higher' ? 'up' : 'down'
}

function getTypeIcon(comparison: TypeComparison): IconName {
  return comparison === 'match'
    ? 'check'
    : comparison === 'partial' ? 'partial' : 'cross'
}

function getTileTone(comparison: NumberComparison | TypeComparison) {
  if (comparison === 'match') {
    return 'border-success/30 bg-success/10 text-success'
  }

  if (comparison === 'partial') {
    return 'border-accent/30 bg-accent/10 text-accent-text'
  }

  if (comparison === 'none') {
    return 'border-danger/30 bg-danger/10 text-danger-text'
  }

  return 'border-secondary/30 bg-secondary/10 text-secondary'
}

function StatTile({ label, value, icon, tone }: StatTileProps) {
  return (
    <div
      className={`relative flex min-h-16 min-w-0 flex-col rounded-lg border px-1 py-2 sm:rounded-xl sm:px-2 lg:min-h-24 lg:px-4 lg:py-3 ${tone}`}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-secondary/10" />

      <div className="flex min-h-5 min-w-0 items-start justify-between gap-0.5 lg:h-9 lg:gap-2">
        <p className="min-w-0 text-[clamp(0.5rem,2.1vw,0.6875rem)] font-semibold uppercase leading-tight tracking-normal text-secondary wrap-anywhere lg:tracking-[0.22em]">
          {label}
        </p>

        <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full border border-current/20 bg-primary/30 md:size-5 lg:size-7">
          <Icon name={icon} className="size-2.5 md:size-3 lg:size-4" />
        </span>
      </div>

      <p className="mt-2 min-w-0 text-center text-[clamp(0.625rem,2.7vw,1.25rem)] font-bold leading-tight wrap-anywhere lg:mt-3">
        {value}
      </p>
    </div>
  )
}

function GuessResultCard({ guessResult }: GuessResultCardProps) {
  const { pokemon, comparison } = guessResult

  return (
    <div className="min-w-0 rounded-2xl border border-line bg-surface p-2 shadow-lg shadow-black/20 sm:p-3">
      <div className="grid min-w-0 grid-cols-[minmax(0,1.65fr)_repeat(4,minmax(0,1fr))] gap-1 sm:gap-2 lg:grid-cols-[minmax(0,2.1fr)_repeat(4,minmax(0,1fr))]">
        <div className="flex min-w-0 items-center gap-1 px-0.5 py-2 sm:gap-2 lg:gap-4 lg:px-4 lg:py-3">
          <img
            src={pokemon.image}
            alt={pokemon.name}
            className="aspect-square w-[clamp(1.125rem,6vw,4.5rem)] shrink-0 object-contain"
          />

          <div className="min-w-0">
            <h2 className="text-[clamp(0.625rem,2.5vw,1.25rem)] font-bold capitalize leading-tight text-secondary wrap-anywhere">
              {pokemon.name}
            </h2>

            <p className="mt-1 text-[clamp(0.5rem,2vw,0.875rem)] text-muted">
              {formatDexNumber(pokemon.id)}
            </p>

            <div className="mt-1 flex flex-wrap gap-1 lg:mt-2 lg:gap-2">
              {pokemon.types.map((type) => (
                <span
                  key={type}
                  className="max-w-full rounded-full border border-line bg-field px-1 py-0.5 text-[clamp(0.5rem,1.8vw,0.6875rem)] font-semibold capitalize text-secondary wrap-anywhere lg:px-2.5 lg:py-1"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>
        </div>

        <StatTile
          label="Dex No."
          value={getNumberValue(comparison.id, 'dex')}
          icon={getNumberIcon(comparison.id)}
          tone={getTileTone(comparison.id)}
        />

        <StatTile
          label="Height"
          value={getNumberValue(comparison.height, 'height')}
          icon={getNumberIcon(comparison.height)}
          tone={getTileTone(comparison.height)}
        />

        <StatTile
          label="Weight"
          value={getNumberValue(comparison.weight, 'weight')}
          icon={getNumberIcon(comparison.weight)}
          tone={getTileTone(comparison.weight)}
        />

        <StatTile
          label="Type"
          value={getTypeValue(comparison.types)}
          icon={getTypeIcon(comparison.types)}
          tone={getTileTone(comparison.types)}
        />
      </div>
    </div>
  )
}

export default GuessResultCard