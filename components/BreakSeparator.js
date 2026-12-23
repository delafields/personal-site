'use client'

import { usePalette } from './ProjectWrapper'

export default function BreakSeparator({ children }) {
  const [lineColor] = usePalette()

  return (
    <div className="w-full max-w-5xl pl-20 pr-4 sm:px-24">
      <p
        className="py-3 text-3xl font-bold text-center uppercase border-y-4 font-['Staatliches'] tracking-wide"
        style={{ borderColor: lineColor }}
      >
        {children}
      </p>
    </div>
  )
}
