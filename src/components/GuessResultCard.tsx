import type { NumberComparison, TypeComparison, GuessResult } from '../pokemon/comparePokemon'

type GuessResultCardProps = {
  guessResult: GuessResult
}

type StatTileProps = {
  label: string
  value: string
  icon: string
  tone: string
}

function formatDexNumber(id: number) {
  return `#${id.toString().padStart(3, '0')}`
}

function getNumberValue(comparison: NumberComparison, label: 'dex' | 'height' | 'weight') {
  if (comparison === 'match') {
    return 'Match'
  }

  if (label === 'height') {
    return comparison === 'higher' ? 'Taller' : 'Shorter'
  }

  if (label === 'weight') {
    return comparison === 'higher' ? 'Heavier' : 'Lighter'
  }

  return comparison === 'higher' ? 'Higher' : 'Lower'
}

function getTypeValue(comparison: TypeComparison) {
  if (comparison === 'match') {
    return 'Match'
  }

  if (comparison === 'partial') {
    return 'Partial'
  }

  return 'Miss'
}

function getNumberIcon(comparison: NumberComparison) {
  if (comparison === 'match') {
    return '✓'
  }

  return comparison === 'higher' ? '↑' : '↓'
}

function getTypeIcon(comparison: TypeComparison) {
  if (comparison === 'match') {
    return '✓'
  }

  if (comparison === 'partial') {
    return '◐'
  }

  return '✕'
}

function getTileTone(comparison: NumberComparison | TypeComparison) {
  if (comparison === 'match') {
    return 'border-emerald-400/30 bg-gradient-to-br from-emerald-500/18 to-emerald-900/30 text-emerald-100'
  }

  if (comparison === 'partial') {
    return 'border-amber-400/30 bg-gradient-to-br from-amber-500/18 to-amber-900/30 text-amber-100'
  }

  if (comparison === 'none') {
    return 'border-rose-400/30 bg-gradient-to-br from-rose-500/18 to-rose-900/30 text-rose-100'
  }

  return 'border-cyan-400/30 bg-gradient-to-br from-cyan-500/18 to-sky-900/30 text-cyan-100'
}

function StatTile({ label, value, icon, tone }: StatTileProps) {
  return (
    <div
      className={`relative flex min-h-16 min-w-0 flex-col rounded-lg border px-1 py-2 sm:rounded-xl sm:px-2 lg:min-h-24 lg:px-4 lg:py-3 ${tone}`}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />

      <div className="flex min-h-5 min-w-0 items-start justify-between gap-0.5 lg:h-9 lg:gap-2">
        <p className="min-w-0 text-[clamp(0.5rem,2.1vw,0.6875rem)] font-semibold uppercase leading-tight tracking-normal text-slate-300 wrap-anywhere lg:tracking-[0.22em]">
          {label}
        </p>

        <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/8 text-[0.55rem] font-bold text-white md:size-5 md:text-xs lg:size-7 lg:text-sm">
          {icon}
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
    <div className="min-w-0 rounded-2xl border border-slate-700 bg-slate-900 p-2 shadow-lg shadow-black/20 sm:p-3">
      <div className="grid min-w-0 grid-cols-[minmax(0,1.65fr)_repeat(4,minmax(0,1fr))] gap-1 sm:gap-2 lg:grid-cols-[minmax(0,2.1fr)_repeat(4,minmax(0,1fr))]">
        <div className="flex min-w-0 items-center gap-1 px-0.5 py-2 sm:gap-2 lg:gap-4 lg:px-4 lg:py-3">
          <img
            src={pokemon.image}
            alt={pokemon.name}
            className="aspect-square w-[clamp(1.125rem,6vw,4.5rem)] shrink-0 object-contain"
          />

          <div className="min-w-0">
            <h2 className="text-[clamp(0.625rem,2.5vw,1.25rem)] font-bold capitalize leading-tight text-white wrap-anywhere">
              {pokemon.name}
            </h2>

            <p className="mt-1 text-[clamp(0.5rem,2vw,0.875rem)] text-slate-400">
              {formatDexNumber(pokemon.id)}
            </p>

            <div className="mt-1 flex flex-wrap gap-1 lg:mt-2 lg:gap-2">
              {pokemon.types.map((type) => (
                <span
                  key={type}
                  className="max-w-full rounded-full border border-slate-700 bg-slate-800 px-1 py-0.5 text-[clamp(0.5rem,1.8vw,0.6875rem)] font-semibold capitalize text-slate-200 wrap-anywhere lg:px-2.5 lg:py-1"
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