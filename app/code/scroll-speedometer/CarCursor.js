'use client'

import { useEffect, useRef } from 'react'

const REST = -35 // degrees, the same lean as a normal arrow cursor
const LIMIT = 55
const MAX_MARKS = 40

// A race car in place of the cursor. The nose is the point that clicks.
// drive.current is { mph, direction }: direction is 1 down the page and -1 up the page.
// A quick stop on the road leaves tire marks.
export default function CarCursor({ drive, roadRef }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const car = el.querySelector('[data-car]')
    const flame = el.querySelector('[data-flame]')
    const brakes = el.querySelector('[data-brakes]')
    const lights = el.querySelector('[data-lights]')
    const root = document.documentElement
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let heading = REST
    let spin = 0
    let steer = 0
    let lastX = null
    let lastMph = 0
    let frame
    let point = null
    let fastAt = -1e9
    let fastest = 0
    const marks = []

    const skid = (direction) => {
      const road = roadRef.current.getBoundingClientRect()
      const length = Math.min(700, fastest * 6)
      // The marks end at the back wheels, which are behind the nose.
      const end = point.y - road.top - direction * 40
      const x = point.x - road.left
      if (x < 20 || x > road.width - 20 || end < 0 || end > road.height) return
      const mark = document.createElement('div')
      mark.style.cssText = `position:absolute;width:28px;left:${x - 14}px;top:${direction > 0 ? end - length : end}px;height:${length}px;border:solid #0b0b0b;border-width:0 7px;opacity:.8;-webkit-mask:linear-gradient(${direction > 0 ? 'to bottom' : 'to top'},transparent,#000 45%);mask:linear-gradient(${direction > 0 ? 'to bottom' : 'to top'},transparent,#000 45%)`
      roadRef.current.append(mark)
      marks.push(mark)
      if (marks.length > MAX_MARKS) marks.shift().remove()
    }
    let last = performance.now()

    const tick = (now) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - last) / 1000))
      last = now
      const { mph, direction } = drive.current
      steer *= Math.exp(-dt * 7)
      // Above a walking speed, the car faces the way that it drives.
      const goal = mph > 4 ? (direction > 0 ? -180 - steer : steer) : REST
      if (calm.matches) heading = goal
      else {
        spin += ((goal - heading) * 130 - spin * 17) * dt
        heading += spin * dt
      }
      car.setAttribute('transform', `rotate(${heading.toFixed(2)})`)
      const heat = mph > LIMIT ? Math.min(1, 0.45 + (mph - LIMIT) / 90) : 0
      const flicker = calm.matches ? 1 : 0.85 + Math.random() * 0.3
      flame.setAttribute('transform', `translate(0 49) scale(${heat ? 1 : 0} ${(heat * flicker).toFixed(2)})`)
      brakes.style.opacity = mph > 1 && mph < lastMph - 0.15 ? 1 : 0
      if (mph > 35) { fastAt = now; fastest = Math.max(fastest, mph) }
      if (mph < 5 && fastest) {
        // From 35 mph to a stop in less than one second is a quick stop.
        if (now - fastAt < 1000 && point) skid(direction)
        fastest = 0
      }
      lastMph = mph
      frame = requestAnimationFrame(tick)
    }

    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      // The speedometer and the ticket keep the real cursor.
      const onHud = Boolean(e.target.shadowRoot)
      root.classList.toggle('hide-real-cursor', !onHud)
      el.style.opacity = onHud ? 0 : 1
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      point = onHud ? null : { x: e.clientX, y: e.clientY }
      if (lastX !== null) steer = Math.max(-35, Math.min(35, steer + (e.clientX - lastX) * 0.8))
      lastX = e.clientX
      lights.style.opacity = e.target.closest?.('a, button') ? 1 : 0
    }
    const leave = () => { el.style.opacity = 0; point = null }

    window.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', leave)
    frame = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      root.classList.remove('hide-real-cursor')
      marks.forEach((mark) => mark.remove())
      cancelAnimationFrame(frame)
    }
  }, [drive, roadRef])

  return (
    <div ref={ref} aria-hidden="true" className="fixed top-0 left-0 z-50 opacity-0 pointer-events-none">
      <svg width="1" height="1" className="block overflow-visible">
        <g data-car>
          <path data-lights d="M-7 4L-20 -34H-3L-4 4ZM7 4L20 -34H3L4 4Z" fill="#ffe27a" fillOpacity="0.75" style={{ opacity: 0 }} />
          <g data-flame transform="scale(0)">
            <path d="M-7 0C-9 12 -4 18 -4 30C0 24 1 22 0 16C3 22 4 26 4 32C9 20 9 10 7 0Z" fill="#f2b632" />
            <path d="M-4 0C-5 8 -1 11 0 19C3 12 5 8 4 0Z" fill="#d8322b" />
          </g>
          <g stroke="#fff" strokeWidth="3" strokeLinejoin="round" fill="#161616">
            <path d="M-13 9H-7V20H-13ZM7 9H13V20H7ZM-14 33H-7V46H-14ZM7 33H14V46H7Z" />
            <path d="M0 0C5 2 7 7 7 14L10 24V44L8 48H-8L-10 44V24L-7 14C-7 7 -5 2 0 0Z" />
          </g>
          <path d="M-13 9H-7V20H-13ZM7 9H13V20H7ZM-14 33H-7V46H-14ZM7 33H14V46H7Z" fill="#161616" />
          <path d="M0 0C5 2 7 7 7 14L10 24V44L8 48H-8L-10 44V24L-7 14C-7 7 -5 2 0 0Z" fill="#d8322b" />
          <path d="M-1.5 1.5H1.5V47H-1.5Z" fill="#fff" />
          <path d="M-6 21C-3 18 3 18 6 21L5 27H-5Z" fill="#161616" />
          <circle cy="35" r="5.5" fill="#fff" />
          <path d="M-1.6 33L0.8 31.4V38.6" stroke="#161616" strokeWidth="1.8" fill="none" />
          <path data-brakes d="M-8 45.5H-3.5V49H-8ZM3.5 45.5H8V49H3.5Z" fill="#ff5a4f" stroke="#fff" strokeWidth="0.8" style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  )
}
