import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { PokemonEntry } from '../pokemon/catalogue'
import Dropdown from './Dropdown'

type GuessFormProps = {
  guess: string
  catalogue: readonly PokemonEntry[]
  onGuessChange: (guess: string) => void
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void
  onGiveUp?: () => void
  disabled: boolean
}

function GuessForm({ guess, catalogue, onGuessChange, onSubmit, onGiveUp, disabled }: GuessFormProps) {
  const [open, setOpen] = useState(false)

  return (
    <form
      className="mt-2 flex w-full shrink-0 items-start gap-2 sm:mt-3 sm:gap-3"
      onSubmit={(event) => {
        setOpen(false)
        onSubmit(event)
      }}
    >
      <Dropdown
        value={guess}
        catalogue={catalogue}
        open={open}
        disabled={disabled}
        onChange={onGuessChange}
        onOpenChange={setOpen}
      />

      <button
        type="submit"
        disabled={disabled}
        className="min-h-12 shrink-0 rounded-lg bg-blue-600 px-2 py-3 text-xs font-semibold transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 sm:text-base"
      >
        Guess
      </button>

      {onGiveUp && (
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            onGiveUp()
          }}
          className="min-h-12 shrink-0 rounded-lg bg-red-700 px-2 py-3 text-xs font-semibold text-white transition-colors hover:bg-red-600 sm:px-5 sm:text-base"
        >
          Give Up
        </button>
      )}
    </form>
  )
}

export default GuessForm