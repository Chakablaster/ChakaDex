import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Navigation from './components/Navigation'
import Footer from './components/Footer'
import StatusPanel from './components/StatusPanel'
import Classic from './pages/Classic'
import Daily from './pages/Daily'
import Statistics from './pages/Statistics'
import Disclaimer from './pages/Disclaimer'
import type { Generation } from './pokemon/generations'
import { getSupportedGeneration } from './pokemon/pokeApi'
import type { RoundConfig } from './game/round'
import { utcDate } from './game/daily'
import { attemptLimit, clockTickMs } from './game/config'
import { routes, disclaimerPath } from './routes'

function App() {
  const [generation, setGeneration] = useState<Generation | null>(null)
  const [error, setError] = useState('')
  const [request, setRequest] = useState(0)
  const [date, setDate] = useState(utcDate)

  useEffect(() => {
    let active = true

    async function loadGeneration() {
      try {
        const data = await getSupportedGeneration()

        if (active) setGeneration(data)
      } catch (error: unknown) {
        if (active) {
          setError(error instanceof Error ? error.message : 'Failed to load Pokémon.')
        }
      }
    }

    void loadGeneration()

    return () => {
      active = false
    }
  }, [request])

  useEffect(() => {
    const update = () => setDate(utcDate())
    const timer = window.setInterval(update, clockTickMs)

    window.addEventListener('focus', update)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', update)
    }
  }, [])

  const classic = useMemo<RoundConfig | null>(() => generation
    ? { mode: 'classic', generation, attemptLimit }
    : null, [generation])

  const daily = useMemo<RoundConfig | null>(() => generation
    ? { mode: 'daily', generation, attemptLimit }
    : null, [generation])

  const unavailable = error ? (
    <StatusPanel
      title="Unable to start ChakaDex"
      message={error}
      onRetry={() => {
        setError('')
        setRequest((value) => value + 1)
      }}
    />
  ) : (
    <StatusPanel title="Loading Pokémon catalogue" loading />
  )

  return (
    <BrowserRouter>
      <main className="flex h-dvh min-h-0 flex-col overflow-hidden bg-primary px-3 py-2 text-secondary sm:px-6 sm:py-3 compact:py-1.5">
        <Navigation />

        <div className="flex min-h-0 flex-1 flex-col">
          <Routes>
            <Route
              path={routes.classic.path}
              element={!error && classic ? <Classic config={classic} /> : unavailable}
            />

            <Route
              path={routes.daily.path}
              element={!error && daily ? <Daily config={daily} date={date} /> : unavailable}
            />

            <Route
              path={routes.statistics.path}
              element={!error && classic && daily ? <Statistics classic={classic} daily={daily} date={date} /> : unavailable}
            />

            <Route
              path={disclaimerPath}
              element={<Disclaimer />}
            />

            <Route
              path="*"
              element={<Navigate to={routes.classic.path} replace />}
            />
          </Routes>
        </div>

        <Footer />
      </main>
    </BrowserRouter>
  )
}

export default App