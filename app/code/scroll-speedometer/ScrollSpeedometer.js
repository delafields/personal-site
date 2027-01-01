'use client'

import { useEffect, useRef, useState } from 'react'
import RaceNumber from '../../../components/RaceNumber'
import CarCursor from './CarCursor'
import Directions from './Directions'

const DOWNLOAD = '/downloads/ScrollSpeedometer.zip'
const STORE = 'scroll-speedometer'
const FEET = 1320 // a quarter mile
const PX_PER_FOOT = 64 // the same 1:18 scale as in hud.js

const signs = [
  [25, 'Speed limit 55'],
  [120, 'Your thumb is the engine'],
  [220, 'You have already seen this post'],
  [330, 'Next exit: going to bed'],
  [440, 'Radar ahead'],
  [560, 'No new messages for 800 feet'],
  [660, 'Halfway. Nobody is making you do this.'],
  [780, 'Someone you went to school with had a baby'],
  [900, 'Scenic view: a window'],
  [1000, 'Recipe in 40 miles, after my life story'],
  [1120, 'Last chance to put the phone down'],
  [1240, 'Brake soon'],
]
const marks = Array.from({ length: 12 }, (_, i) => (i + 1) * 100)

function read() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {} } catch { return {} }
}
function write(changes) {
  try { localStorage.setItem(STORE, JSON.stringify({ ...read(), ...changes })) } catch {}
}

function Checkers({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`h-16 ${className}`}
      style={{ background: 'repeating-conic-gradient(#161616 0 25%, #fff 0 50%) 0 0 / 32px 32px' }}
    />
  )
}

export default function ScrollSpeedometer() {
  const roadRef = useRef(null)
  const drive = useRef({ mph: 0, direction: 1 })
  const [slip, setSlip] = useState(null)

  useEffect(() => {
    let hud
    let gone = false
    // The run starts at the start line and stops at the finish line, in the middle of the screen.
    let started = null
    let clean = true
    let top = 0
    let roadAt = null

    const check = () => {
      const box = roadRef.current.getBoundingClientRect()
      if (roadAt !== null && box.top !== roadAt) drive.current.direction = box.top < roadAt ? 1 : -1
      roadAt = box.top
      const line = window.innerHeight / 2
      if (box.top > line) { started = null; return }
      if (box.bottom > line) {
        if (started === null) { started = performance.now(); clean = true; top = 0 }
        return
      }
      if (started === null) return
      if (!clean) setSlip({ jumped: true })
      else {
        const seconds = (performance.now() - started) / 1000
        const old = read().best
        const best = old ? Math.min(old, seconds) : seconds
        write({ best })
        setSlip({ seconds, top: Math.round(top), best, record: !old || seconds < old })
      }
      started = null
    }

    import('../../../extensions/scroll-speedometer/hud.js').then(() => {
      if (gone) return
      hud = globalThis.ScrollSpeedometer.create({
        saved: read(),
        save: write,
        addToday: (add) => write({ today: globalThis.ScrollSpeedometer.addToDay(read().today, add) }),
        onFrame: (mph) => { top = Math.max(top, mph); drive.current.mph = mph },
        onJump: () => { clean = false },
      })
      // After the speedometer, so that it reports a jump before the finish line check.
      window.addEventListener('scroll', check, { capture: true, passive: true })
    })
    return () => {
      gone = true
      window.removeEventListener('scroll', check, { capture: true })
      hud?.destroy()
    }
  }, [])

  const button = 'inline-flex items-center px-4 py-2 min-h-11 text-sm font-bold'

  return (
    <div data-scroll-speedometer className="flex flex-col items-center w-full gap-10">
      <div className="w-full max-w-6xl">
        <p className="max-w-4xl text-xl font-bold leading-snug tracking-tight sm:text-2xl">
          See how fast you scroll. Go over 55 for too long and you get a speeding ticket when you stop.
        </p>
        <p className="max-w-2xl mt-4">
          Your screen is a 1:18 road, the same scale as a die-cast car. The road below is a quarter mile. Scroll it as fast as you can. Turn the sound on first.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          <a href={DOWNLOAD} download className={`${button} bg-racered text-white hover:bg-ink`}>Download for Chrome</a>
          <a href="#install" className={`${button} bg-white shadow-poster hover:text-racered`}>Skip the road</a>
        </div>
      </div>

      <div className="w-full max-w-3xl">
        <p className="pb-3 text-3xl font-bold tracking-tight">Start</p>
        <Checkers />
        <div ref={roadRef} className="relative overflow-hidden bg-[#2b2b2b]" style={{ height: FEET * PX_PER_FOOT }}>
          <div aria-hidden="true" className="absolute inset-y-0 w-2 bg-white left-3" />
          <div aria-hidden="true" className="absolute inset-y-0 w-2 bg-white right-3" />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 w-3 -translate-x-1/2 left-1/2"
            style={{ background: 'repeating-linear-gradient(#f2b632 0 160px, transparent 160px 400px)' }}
          />
          {marks.map((feet) => (
            <div key={feet} className="absolute left-[8%] w-[34%] text-white/85" style={{ top: feet * PX_PER_FOOT }}>
              <RaceNumber value={feet} className="w-full h-auto" />
              <p className="mt-3 text-2xl font-bold tracking-tight">feet</p>
            </div>
          ))}
          {signs.map(([feet, text]) => (
            <p
              key={feet}
              className="absolute right-[8%] w-[36%] p-3 text-lg font-bold leading-tight tracking-tight bg-white border-4 border-ink outline-4 outline-white sm:p-5 sm:text-3xl"
              style={{ top: feet * PX_PER_FOOT + 420 }}
            >
              {text}
            </p>
          ))}
        </div>
        <Checkers />
        <div aria-live="polite" className="p-6 bg-white shadow-poster sm:p-8">
          <h2 className="text-3xl font-bold tracking-tight">Finish</h2>
          {!slip && <p className="mt-3">Your time shows here after a full run from the start line.</p>}
          {slip?.jumped && <p className="mt-3">You jumped ahead, so there is no time for this run. Go back to the start and scroll the full road.</p>}
          {slip?.seconds && (
            <>
              <dl className="grid grid-cols-1 gap-4 mt-5 sm:grid-cols-3">
                {[['Quarter mile', `${slip.seconds.toFixed(2)} s`], ['Top speed', `${slip.top} mph`], ['Your best', `${slip.best.toFixed(2)} s`]].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-600">{label}</dt>
                    <dd className="text-3xl font-bold tracking-tight tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              {slip.record && <p className="mt-5 font-bold text-racered">That&apos;s your fastest run.</p>}
            </>
          )}
        </div>
      </div>

      <CarCursor drive={drive} roadRef={roadRef} />

      <div id="install" className="flex flex-col items-start w-full max-w-6xl gap-4 pt-8 pb-60 border-t-8 border-racered scroll-mt-6">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Get it on every website</h2>
        <p className="max-w-2xl">
          The Chrome extension puts the same speedometer on all your tabs. It&apos;s free. You need Chrome on a computer.
        </p>
        <a href={DOWNLOAD} download className={`${button} bg-racered text-white hover:bg-ink`}>Download for Chrome</a>
        <Directions />
      </div>
    </div>
  )
}
