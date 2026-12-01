const paths = {
  gamepad: 'M6 12h4m-2-2v4m7-1h.01m3-3h.01M6 6h12c2 0 3 2 3.4 4l1 5.5a3 3 0 0 1-5 2.5L14 15h-4l-3.4 3a3 3 0 0 1-5-2.5l1-5.5C3 8 4 6 6 6Z',
  calendar: 'M8 2v4m8-4v4M3 10h18M8 14h.01m4 0h.01m4 0h.01M8 18h.01m4 0h.01m4 0h.01M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  chart: 'M3 3v18h18M8 16v-5m5 5V7m5 9v-8',
  trophy: 'M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4ZM7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4',
  alert: 'M12 8v4M12 16h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  flag: 'M4 22V3M4 4c6-5 10 5 16 0v12c-6 5-10-5-16 0',
  refresh: 'M20 11a8 8 0 1 0-2.3 6M20 4v7h-7',
  check: 'm5 12 4 4L19 6',
  up: 'M12 19V5m-7 7 7-7 7 7',
  down: 'M12 5v14m-7-7 7 7 7-7',
  partial: 'M12 2v20M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  cross: 'm6 6 12 12M18 6 6 18',
} as const

export type IconName = keyof typeof paths

function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={paths[name]} />
    </svg>
  )
}

export default Icon