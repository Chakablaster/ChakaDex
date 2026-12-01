import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { searchPokemon, type PokemonEntry } from '../pokemon/catalogue'

type DropdownProps = {
  value: string
  catalogue: readonly PokemonEntry[]
  open: boolean
  disabled: boolean
  onChange: (value: string) => void
  onOpenChange: (open: boolean) => void
}

function getSpriteUrl(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
}

function Dropdown({ value, catalogue, open, disabled, onChange, onOpenChange }: DropdownProps) {
  const [activeIndex, setActiveIndex] = useState(-1)
  const [placement, setPlacement] = useState({ above: false, maxHeight: 224 })

  const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLUListElement | null>(null)
  const listId = useId()

  const suggestions = searchPokemon(catalogue, value)
  const visible = open && !disabled && suggestions.length > 0
  const activeOption = visible ? suggestions[activeIndex] : undefined
  const activeOptionId = activeOption ? `${listId}-${activeOption.id}` : undefined

  useLayoutEffect(() => {
    if (!visible) return

    function updatePlacement() {
      const input = inputRef.current

      if (!input) return

      const bounds = input.getBoundingClientRect()
      const viewport = window.visualViewport

      const top = viewport?.offsetTop ?? 0
      const bottom = top + (viewport?.height ?? window.innerHeight)

      const above = Math.max(0, bounds.top - top - 16)
      const below = Math.max(0, bottom - bounds.bottom - 16)

      const openAbove = below < 224 && above > below

      setPlacement({
        above: openAbove,
        maxHeight: Math.min(224, openAbove ? above : below),
      })
    }

    updatePlacement()

    const observer = new ResizeObserver(updatePlacement)

    if (inputRef.current) {
      observer.observe(inputRef.current)
    }

    if (inputRef.current?.parentElement?.parentElement?.parentElement) {
      observer.observe(inputRef.current.parentElement.parentElement.parentElement)
    }

    window.addEventListener('resize', updatePlacement)
    window.visualViewport?.addEventListener('resize', updatePlacement)
    window.visualViewport?.addEventListener('scroll', updatePlacement)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updatePlacement)
      window.visualViewport?.removeEventListener('resize', updatePlacement)
      window.visualViewport?.removeEventListener('scroll', updatePlacement)
    }
  }, [visible])

  useEffect(() => {
    if (!activeOptionId) return

    const list = listRef.current
    const item = document.getElementById(activeOptionId)

    if (!list || !item) return

    const bounds = list.getBoundingClientRect()
    const option = item.getBoundingClientRect()

    if (option.top < bounds.top) {
      list.scrollTop += option.top - bounds.top
    } else if (option.bottom > bounds.bottom) {
      list.scrollTop += option.bottom - bounds.bottom
    }
  }, [activeOptionId])

  function closeDropdown() {
    onOpenChange(false)
    setActiveIndex(-1)
  }

  function selectPokemon(pokemon: PokemonEntry) {
    onChange(pokemon.name)
    closeDropdown()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return

    if (event.key === 'Escape') {
      closeDropdown()
      return
    }

    if (!suggestions.length) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()

      setActiveIndex((index) =>
        open ? Math.min(index + 1, suggestions.length - 1) : 0,
      )

      onOpenChange(true)
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()

      setActiveIndex((index) =>
        !open || index < 0 ? suggestions.length - 1 : Math.max(index - 1, 0),
      )

      onOpenChange(true)
    }

    if (event.key === 'Enter' && activeOption) {
      event.preventDefault()
      selectPokemon(activeOption)
    }
  }

  return (
    <div
      className="relative min-w-0 flex-1"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          closeDropdown()
        }
      }}
    >
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Pokémon name"
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={visible ? listId : undefined}
        aria-activedescendant={activeOptionId}
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          setActiveIndex(-1)
          onOpenChange(true)
        }}
        onFocus={() => {
          setActiveIndex(-1)
          onOpenChange(true)
        }}
        onKeyDown={handleKeyDown}
        placeholder="Enter a Pokémon name"
        disabled={disabled}
        className="min-h-12 w-full min-w-0 rounded-lg bg-slate-800 px-2 py-3 text-base outline-none transition focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
      />

      {visible && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Matching Pokémon"
          style={{ maxHeight: placement.maxHeight }}
          className={`custom-scrollbar absolute inset-x-0 z-20 overflow-y-auto overscroll-contain rounded-lg border border-slate-700 bg-slate-800 p-1 shadow-xl ${
            placement.above ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
        >
          {suggestions.map((pokemon, index) => (
            <li
              key={pokemon.id}
              id={`${listId}-${pokemon.id}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectPokemon(pokemon)}
              className={`cursor-pointer rounded-md px-2 py-2 text-sm transition-colors sm:text-base ${
                index === activeIndex
                  ? 'bg-slate-600 text-white'
                  : 'text-slate-200 hover:bg-slate-700'
              }`}
            >
              <div className="grid grid-cols-[2rem_minmax(0,1fr)_2rem] items-center gap-1 sm:gap-2">
                <img
                  src={getSpriteUrl(pokemon.id)}
                  alt=""
                  aria-hidden="true"
                  className="game-sprite size-8 justify-self-start object-contain"
                />

                <span className="min-w-0 text-center capitalize wrap-anywhere">
                  {pokemon.name}
                </span>

                <span className="size-8" aria-hidden="true" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Dropdown