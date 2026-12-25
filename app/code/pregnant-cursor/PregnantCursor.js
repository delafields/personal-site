'use client'

import { useEffect, useRef, useState } from 'react'
import { cursorMarkup } from './cursorArt'

const SAMPLE = 'Copy this sentence and your cursor is expecting.'
const CURSOR_SCALE = 0.125
// The notarized zip from desktop/pregnant-cursor/build.sh.
const DOWNLOAD = '/downloads/PregnantCursor.zip'

// True when the page has something selected to copy.
function hasSelection() {
  const el = document.activeElement
  if (el && typeof el.selectionStart === 'number') return el.selectionStart !== el.selectionEnd
  return String(window.getSelection()).length > 0
}

export default function PregnantCursor() {
  const [full, setFull] = useState(false)
  const [text, setText] = useState('')
  const pointerRef = useRef(null)
  const smallRef = useRef(null)
  const bigRef = useRef(null)
  const anim = useRef({ t: 0, v: 0 })

  // Clipboard events on this page.
  useEffect(() => {
    const onCopy = () => { if (hasSelection()) setFull(true) }
    const onPaste = () => setFull(false)
    document.addEventListener('copy', onCopy)
    document.addEventListener('cut', onCopy)
    document.addEventListener('paste', onPaste)
    return () => {
      document.removeEventListener('copy', onCopy)
      document.removeEventListener('cut', onCopy)
      document.removeEventListener('paste', onPaste)
    }
  }, [])

  // Replace the real cursor. Only for a mouse or a trackpad.
  useEffect(() => {
    const el = pointerRef.current
    const root = document.documentElement
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      root.classList.add('hide-real-cursor')
      el.style.opacity = 1
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }
    const leave = () => { el.style.opacity = 0 }
    window.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      root.classList.remove('hide-real-cursor')
    }
  }, [])

  // Copy: a spring, so that the belly bounces. Paste: a quick reverse.
  useEffect(() => {
    const a = anim.current
    const goal = full ? 1 : 0
    const draw = () => {
      smallRef.current.innerHTML = cursorMarkup(a.t, 'small')
      bigRef.current.innerHTML = cursorMarkup(a.t, 'big')
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      a.t = goal
      a.v = 0
      draw()
      return
    }
    let frame
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.04, Math.max(0, (now - last) / 1000))
      last = now
      if (full) {
        for (let i = 0; i < 4; i++) {
          a.v += ((1 - a.t) * 70 - a.v * 9) * (dt / 4)
          a.t += a.v * (dt / 4)
        }
      } else {
        a.v = 0
        a.t = Math.max(0, a.t - dt / 0.45)
      }
      const done = Math.abs(goal - a.t) < 0.001 && Math.abs(a.v) < 0.01
      if (done) a.t = goal
      draw()
      if (!done) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [full])

  const copySample = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE)
    } catch {
      // The browser blocked the clipboard. The cursor still changes.
    }
    setFull(true)
  }

  const pasteSample = () => {
    if (!full) return
    setText((old) => old + SAMPLE)
    setFull(false)
  }

  const button = 'px-4 py-2 min-h-11 text-sm font-bold bg-racered text-white hover:bg-ink'

  return (
    <>
      <p className="w-full max-w-6xl text-xl font-bold leading-snug tracking-tight sm:text-2xl">
        Your cursor gets pregnant when there is something on your clipboard. Paste it and everything goes back to normal.
      </p>
      <div className="grid w-full max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-10">
        <div className="flex items-center justify-center bg-[#f2b632] border-8 border-white shadow-poster aspect-[4/3]">
          <svg viewBox="-25 -20 190 235" className="h-4/5" role="img" aria-label={full ? 'A pregnant cursor in a small striped shirt' : 'A normal cursor'}>
            <g ref={bigRef} />
          </svg>
        </div>

        <div className="flex flex-col items-start gap-6">
          <div className="w-full">
            <p className="p-4 bg-white shadow-poster">{SAMPLE}</p>
            <button type="button" onClick={copySample} className={`mt-3 ${button}`}>Copy</button>
          </div>
          <div className="w-full">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              aria-label="Paste here"
              placeholder="Paste here"
              className="block w-full p-4 bg-white shadow-poster resize-none focus:outline-2 focus:outline-racered"
            />
            <button type="button" onClick={pasteSample} className={`mt-3 ${button}`}>Paste</button>
          </div>
          <p aria-live="polite" className="text-sm text-slate-600">
            {full ? 'Clipboard: full. Congratulations.' : 'Clipboard: empty.'}
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start w-full max-w-6xl gap-4 pt-8 border-t-8 border-racered">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Get it on your whole Mac</h2>
        <p className="max-w-2xl">
          This page only knows about copies you make here. The app works everywhere. It&apos;s free and needs macOS 13 or later.
        </p>
        <a href={DOWNLOAD} download className={`inline-flex items-center ${button}`}>Download for Mac</a>
        <p className="max-w-2xl text-sm text-slate-600">
          macOS will ask if the app can receive keystrokes. That&apos;s how it knows you pasted. It only looks for Command-V. It never reads what you copied, and it doesn&apos;t save or send anything.
        </p>
      </div>

      <div ref={pointerRef} aria-hidden="true" className="fixed top-0 left-0 z-50 opacity-0 pointer-events-none">
        <svg width="1" height="1" className="block overflow-visible">
          <g transform={`scale(${CURSOR_SCALE})`} ref={smallRef} />
        </svg>
      </div>
    </>
  )
}
