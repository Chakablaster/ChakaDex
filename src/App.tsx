import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Navigation from './components/Navigation'
import StatusPanel from './components/StatusPanel'
import Classic from './pages/Classic'
import Daily from './pages/Daily'
import Statistics from './pages/Statistics'
import { supportedGenerationIds, type Generation } from './pokemon/generations'
import { getGeneration } from './pokemon/pokeApi'
import type { RoundConfig } from './game/round'
import { utcDate } from './game/daily'

const attemptLimit = 5

function App() {
  const [generation, setGeneration] = useState<Generation | null>(null)
  const [error, setError] = useState('')
  const [request, setRequest] = useState(0)
  const [date, setDate] = useState(utcDate)

  const generationId = supportedGenerationIds[0]

  useEffect(() => {
    let active = true

    async function loadGeneration() {
      try {
        const data = await getGeneration(generationId)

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
  }, [generationId, request])

  useEffect(() => {
    const update = () => setDate(utcDate())

    const timer = window.setInterval(update, 1000)

    window.addEventListener('focus', update)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', update)
    }
  }, [])

  const classic: RoundConfig | null = generation
    ? { mode: 'classic', generation, attemptLimit }
    : null

  const daily: RoundConfig | null = generation
    ? { mode: 'daily', generation, attemptLimit }
    : null

  return (
    <BrowserRouter>
      <main className="flex h-dvh min-h-0 flex-col overflow-hidden bg-slate-950 px-3 py-2 text-white sm:px-6 sm:py-3 compact:py-1.5">
        <Navigation />

        <div className="flex min-h-0 flex-1 flex-col">
          {error ? (
            <StatusPanel
              title="Unable to start ChakaDex"
              message={error}
              onRetry={() => {
                setError('')
                setRequest((value) => value + 1)
              }}
            />
          ) : classic && daily ? (
            <Routes>
              <Route
                path="/"
                element={<Classic config={classic} />}
              />

              <Route
                path="/daily"
                element={<Daily config={daily} date={date} />}
              />

              <Route
                path="/statistics"
                element={<Statistics classic={classic} daily={daily} date={date} />}
              />

              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />
            </Routes>
          ) : (
            <StatusPanel title="Loading Pokémon catalogue" loading />
          )}
        </div>
      </main>
    </BrowserRouter>
  )
}

export default App