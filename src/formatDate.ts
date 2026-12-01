export function formatDate(value: string, includeWeekday = false): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(includeWeekday ? { weekday: 'long' } : {}),
    ...(dateOnly ? { timeZone: 'UTC' } : {}),
  }).format(new Date(value))
}