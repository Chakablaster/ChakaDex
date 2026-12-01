import { NavLink } from 'react-router'
import { routes } from '../routes'
import Icon from './Icon'

function Navigation() {
  return (
    <header className="mx-auto mb-2 w-full max-w-6xl shrink-0 sm:mb-3 compact:mb-1.5">
      <h1 className="mb-2 text-center text-2xl font-bold sm:text-3xl compact:mb-1 compact:text-xl">
        ChakaDex
      </h1>

      <nav
        aria-label="Game navigation"
        className="mx-auto flex w-full max-w-xl gap-1.5 rounded-xl border border-line bg-surface p-1.5 compact:p-1"
      >
        {Object.values(routes).map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            className={({ isActive }) =>
              `flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-center text-sm font-semibold leading-tight transition-colors sm:text-base compact:py-1 compact:text-xs ${
                isActive
                  ? 'bg-accent text-primary'
                  : 'text-muted hover:bg-field hover:text-secondary'
              }`
            }
          >
            <Icon name={icon} className="size-5 shrink-0 compact:size-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

export default Navigation