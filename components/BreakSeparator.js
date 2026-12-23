'use client'

import { usePalette } from './ProjectWrapper'

export default function BreakSeparator({ children }) {
  const [lineColor] = usePalette()

  return (
    <p
      className="w-full max-w-6xl py-4 text-2xl font-bold tracking-tight text-center border-y-8 first-letter:uppercase"
      style={{ borderColor: lineColor }}
    >
      {children}
    </p>
  )
}
