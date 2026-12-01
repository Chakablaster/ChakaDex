import { useEffect, useState } from 'react'
import { hintUnlockAttempts } from '../game/config'
import { getPokemonHints, type PokemonHints } from '../pokemon/pokeApi'

type HintsProps = {
  pokemonId: number
  incorrectGuesses: number
}

function Hints({ pokemonId, incorrectGuesses }: HintsProps) {
  const [hints, setHints] = useState<PokemonHints | null>(null)
  const [failed, setFailed] = useState(false)
  const [request, setRequest] = useState(0)

  const showColour = incorrectGuesses >= hintUnlockAttempts.colour
  const showGeneration = incorrectGuesses >= hintUnlockAttempts.generation
  const unlocked = showColour || showGeneration

  useEffect(() => {
    if (!unlocked) return

    let active = true

    getPokemonHints(pokemonId)
      .then((data) => {
        if (active) setHints(data)
      })
      .catch(() => {
        if (active) setFailed(true)
      })

    return () => {
      active = false
    }
  }, [pokemonId, unlocked, request])

  if (!unlocked) return null

  if (failed) {
    return (
      <div className="mt-2 flex shrink-0 items-center justify-between gap-2 rounded-lg border border-line bg-field px-3 py-2 text-xs">
        <span className="text-muted">
          Unable to load hints
        </span>

        <button
          type="button"
          onClick={() => {
            setFailed(false)
            setRequest((value) => value + 1)
          }}
          className="font-semibold text-accent-text hover:text-accent"
        >
          Retry hints
        </button>
      </div>
    )
  }

  if (!hints) {
    return (
      <div
        role="status"
        className="mt-2 shrink-0 rounded-lg border border-line bg-field px-3 py-2 text-center text-xs text-muted"
      >
        Loading hints...
      </div>
    )
  }

  const visibleHints = [
    {
      label: 'Colour',
      value: hints.colour,
      visible: showColour,
    },
    {
      label: 'Generation',
      value: hints.generation,
      visible: showGeneration,
    },
  ].filter((hint) => hint.visible)

  return (
    <div
      role="status"
      aria-label="Unlocked hints"
      className="mt-2 flex shrink-0 gap-2 compact:mt-1"
    >
      {visibleHints.map(({ label, value }) => (
        <div
          key={label}
          className="min-w-0 flex-1 rounded-lg border border-accent/30 bg-accent/10 px-2 py-1.5 text-center compact:py-1"
        >
          <p className="text-xs text-muted">
            {label}
          </p>

          <p className="text-sm font-semibold capitalize text-accent-text wrap-anywhere">
            {value}
          </p>
        </div>
      ))}
    </div>
  )
}

export default Hints