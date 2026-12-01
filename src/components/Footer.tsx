import { Link } from 'react-router'
import { disclaimerPath } from '../routes'

function Footer() {
  return (
    <footer className="mx-auto mt-2 w-full max-w-6xl shrink-0 border-t border-line pt-1.5 text-center text-xs leading-tight text-muted compact:mt-1 compact:pt-1">
      <p>Unofficial Pokémon fan project. All Pokémon rights belong to their respective owners.</p>

      <Link
        to={disclaimerPath}
        className="font-medium text-accent-text underline underline-offset-2 hover:text-accent"
      >
        Disclaimer &amp; Attribution
      </Link>
    </footer>
  )
}

export default Footer