type AttemptIndicatorProps = {
  attempts: number
  limit: number
}

function AttemptIndicator({ attempts, limit }: AttemptIndicatorProps) {
  const remaining = Math.max(0, limit - attempts)

  return (
    <div className="mb-2 shrink-0 sm:mb-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-300">
          Attempts remaining
        </span>

        <span className="shrink-0 text-sm font-semibold tabular-nums text-white">
          {remaining} / {limit}
        </span>
      </div>

      <div className="mt-2 flex gap-1.5 sm:gap-2" aria-hidden="true">
        {Array.from({ length: limit }, (_, index) => (
          <div
            key={index}
            className={`h-1.5 min-w-0 flex-1 rounded-full transition-colors ${
              index < remaining ? 'bg-blue-600' : 'bg-slate-700'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export default AttemptIndicator