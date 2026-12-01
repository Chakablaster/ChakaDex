import type { Pokemon } from '../pokemon/pokemon'

type PokemonSilhouetteProps = {
  pokemon: Pokemon
  revealed: boolean
}

function PokemonSilhouette({ pokemon, revealed }: PokemonSilhouetteProps) {
  return (
    <div className="mx-auto flex max-h-64 min-h-0 w-full max-w-64 flex-1 items-center justify-center">
      <img
        src={pokemon.image}
        alt={revealed ? pokemon.name : 'Hidden Pokémon silhouette'}
        className={`h-full min-h-0 w-full object-contain transition ${
          revealed ? '' : 'brightness-0'
        }`}
      />
    </div>
  )
}

export default PokemonSilhouette