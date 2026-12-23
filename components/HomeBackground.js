'use client'

import { useEffect, useRef } from 'react'

// Two paper shapes on black. Their borders move slowly, like water.
// Coordinates are in a 900 x 600 box that covers the screen from the top left,
// so the bottom right shape is out of view on narrow screens.
const amplitude = 7 // how far a border moves, in box units
const speed = 0.25 // radians each second

// Each border: the corner it turns around, then its curve [start, control, control, end, ...]
const borders = [
  {
    corner: [0, 0],
    phase: 0,
    curve: [[432.7, 0], [421.5, 55.7], [410.2, 111.5], [388, 160.7], [365.8, 210], [332.6, 252.8], [294.9, 294.9], [257.1, 336.9], [214.8, 378.3], [164.9, 398.2], [115, 418.1], [57.5, 416.5], [0, 415]],
  },
  {
    corner: [900, 600],
    phase: 2,
    curve: [[-411, 0], [-415.7, -58.6], [-420.3, -117.3], [-399.7, -165.6], [-379.1, -213.9], [-333.3, -251.9], [-291.3, -291.3], [-249.4, -330.8], [-211.3, -371.6], [-163.4, -394.5], [-115.5, -417.3], [-57.8, -422.2], [0, -427]],
  },
]

const steps = 16

function sample(curve) {
  const points = []
  for (let i = 0; i + 3 < curve.length; i += 3) {
    for (let s = i ? 1 : 0; s <= steps; s++) {
      const t = s / steps
      const u = 1 - t
      points.push([0, 1].map((axis) =>
        u ** 3 * curve[i][axis] + 3 * u * u * t * curve[i + 1][axis] + 3 * u * t * t * curve[i + 2][axis] + t ** 3 * curve[i + 3][axis]
      ))
    }
  }
  return points
}

const shapes = borders.map(({ corner, phase, curve }) => ({ corner, phase, points: sample(curve) }))

// Push each border point in or out from the corner. Two waves of different
// length and speed keep the motion from looking like a loop.
function getPath({ corner, phase, points }, seconds) {
  const time = seconds * speed + phase
  const line = points.map(([x, y], i) => {
    const along = i / (points.length - 1)
    const push = amplitude * (Math.sin(along * 7 + time) + 0.6 * Math.sin(along * 12 - time * 1.4))
    const scale = 1 + push / Math.hypot(x, y)
    return `${(corner[0] + x * scale).toFixed(1)} ${(corner[1] + y * scale).toFixed(1)}`
  })
  return `M${corner.join(' ')}L${line.join('L')}Z`
}

export default function HomeBackground() {
  const paths = useRef([])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame
    let start
    const draw = (now) => {
      start ??= now
      shapes.forEach((shape, i) => paths.current[i]?.setAttribute('d', getPath(shape, (now - start) / 1000)))
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 900 600"
      preserveAspectRatio="xMinYMin slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id="cream-paper" width="900" height="600" patternUnits="userSpaceOnUse">
          <image href="/bgImages/paper-cream.webp" width="900" height="600" />
        </pattern>
      </defs>
      <rect width="900" height="600" fill="#001220" />
      <image href="/bgImages/paper-black.webp" width="900" height="600" />
      {shapes.map((shape, i) => (
        <path key={i} ref={(el) => { paths.current[i] = el }} d={getPath(shape, 0)} fill="url(#cream-paper)" />
      ))}
    </svg>
  )
}
