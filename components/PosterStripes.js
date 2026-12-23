'use client'

import { usePalette } from './ProjectWrapper'

// Diagonal racing stripes for the inside of a poster. They mix where they cross.
// They wipe in when the card is hovered or focused.
// Each band is [palette index, polygon points] in a 400 x 560 box.
const layouts = [
  [
    [2, '0,345 0,415 400,125 400,30'],
    [0, '40,560 125,560 400,265 400,170'],
    [1, '0,455 0,515 400,345 400,285'],
    [2, '0,560 0,525 400,330 400,365 60,560'],
  ],
  [
    [0, '0,300 0,385 400,215 400,130'],
    [1, '0,560 0,500 400,60 400,150 30,560'],
    [2, '60,560 140,560 400,275 400,195'],
  ],
  [
    [1, '0,400 0,480 400,190 400,110'],
    [2, '0,330 0,375 400,330 400,270'],
    [0, '0,560 0,530 400,210 400,300 85,560'],
  ],
]

export default function PosterStripes({ variant = 0 }) {
  const palette = usePalette()

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 400 560"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {layouts[variant % layouts.length].map(([color, points], i) => (
        <polygon
          key={points}
          points={points}
          fill={palette[color]}
          className="mix-blend-multiply stripe-wipe"
          style={{ transitionDelay: `${i * 80}ms` }}
        />
      ))}
    </svg>
  )
}
