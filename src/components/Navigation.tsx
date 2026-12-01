import { NavLink } from 'react-router'

const pages = [
  {
    to: '/',
    label: 'Classic',
    icon: 'M6 12h4m-2-2v4m7-1h.01m3-3h.01M6 6h12c2 0 3 2 3.4 4l1 5.5a3 3 0 0 1-5 2.5L14 15h-4l-3.4 3a3 3 0 0 1-5-2.5l1-5.5C3 8 4 6 6 6Z',
  },
  {
    to: '/daily',
    label: 'Daily',
    icon: 'M8 2v4m8-4v4M3 10h18M8 14h.01m4 0h.01m4 0h.01M8 18h.01m4 0h.01m4 0h.01M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  },
  {
    to: '/statistics',
    label: 'Statistics',
    icon: 'M3 3v18h18M8 16v-5m5 5V7m5 9v-8',
  },
]

function Navigation() {
  return (
    <header className="mx-auto mb-2 w-full max-w-6xl shrink-0 sm:mb-3 compact:mb-1.5">
      <h1 className="mb-2 text-center text-2xl font-bold sm:text-3xl compact:mb-1 compact:text-xl">
        ChakaDex
      </h1>

      <nav
        aria-label="Game navigation"
        className="mx-auto grid w-full max-w-xl grid-cols-3 gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1.5 compact:p-1"
      >
        {pages.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-center text-sm font-semibold leading-tight transition-colors sm:text-base compact:py-1 compact:text-xs ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5 shrink-0 compact:size-4"
            >
              <path d={icon} />
            </svg>

            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

export default Navigation