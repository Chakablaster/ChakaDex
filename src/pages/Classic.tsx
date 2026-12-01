import Game from '../components/Game'
import type { RoundConfig } from '../game/round'

function Classic({ config }: { config: RoundConfig }) {
  return <Game config={config} />
}

export default Classic