type StatusPanelProps = {
  title: string
  message?: string
  loading?: boolean
  onRetry?: () => void
}

function StatusPanel({ title, message, loading, onRetry }: StatusPanelProps) {
  return (
    <section
      role={loading ? 'status' : 'alert'}
      className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-center sm:p-8"
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-8 animate-spin rounded-full border-4 border-line border-t-accent motion-reduce:animate-none"
        />
      )}

      <h2 className="text-lg font-semibold sm:text-xl">
        {title}
      </h2>

      {message && (
        <p className="wrap-anywhere text-sm text-muted">
          {message}
        </p>
      )}

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="w-full rounded-xl bg-accent px-4 py-3 font-semibold text-primary hover:bg-accent/85"
        >
          Try again
        </button>
      )}
    </section>
  )
}

export default StatusPanel