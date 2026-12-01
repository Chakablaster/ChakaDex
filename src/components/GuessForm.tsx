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
        className="min-h-12 shrink-0 rounded-lg bg-accent px-2 py-3 text-xs font-semibold text-primary transition-colors hover:bg-accent/85 disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 sm:text-base"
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
          className="min-h-12 shrink-0 rounded-lg bg-danger px-2 py-3 text-xs font-semibold text-primary transition-colors hover:bg-danger/85 sm:px-5 sm:text-base"
        >
          Give Up
        </button>
      )}
    </form>
  )
}

export default GuessForm