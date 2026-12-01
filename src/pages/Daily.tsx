import Game from '../components/Game'
import type { RoundConfig } from '../game/round'

function Daily({ config, date }: { config: RoundConfig; date: string }) {
  return <Game key={date} config={config} date={date} />
}

export default Daily