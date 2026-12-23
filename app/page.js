'use client'

import Link from 'next/link'
import useSound from 'use-sound'
import HomeBackground from '../components/HomeBackground'

export default function Home() {
  const [playDrill] = useSound('/sounds/drill.mp3')
  const [playKeyboard] = useSound('/sounds/keyboard.mp3')
  const [playRecorder] = useSound('/sounds/recorder.mp3')

  return (
    <div className="relative box-border overflow-hidden">
      <HomeBackground />
      <main
        className="relative uppercase w-screen h-screen text-center sm:text-left py-2 grid grid-rows-[1fr_2fr_1fr] sm:grid-rows-[1fr_4fr_1fr] font-body"
      >
        <div className="flex flex-col items-center pt-12 sm:pt-4 sm:pl-6 sm:w-fit">
          {/* The size follows the screen, so that the name stays on the light shape. */}
          <h1 className="text-[min(2.75rem,11vw)] sm:text-[min(4.125rem,max(5vw,7.5vh))] font-bold leading-none tracking-tighter text-ink">Jeremy Fields</h1>
        </div>
        <div></div>
        <div className="flex flex-col items-center sm:items-end sm:mr-12 sm:mb-16 gap-2">
          <Link
            href="/builds"
            className="text-3xl font-bold leading-tight tracking-tight text-racered hover:opacity-60 cursor-drill"
            onMouseEnter={playDrill}
          >
            Physical builds
          </Link>
          <Link
            href="/code"
            className="text-3xl font-bold leading-tight tracking-tight text-racered hover:opacity-60 cursor-imac"
            onMouseEnter={playKeyboard}
          >
            Code builds
          </Link>
          <Link
            href="/tunes"
            className="text-3xl font-bold leading-tight tracking-tight text-racered hover:opacity-60 cursor-music"
            onMouseEnter={playRecorder}
          >
            Tunes
          </Link>
          <Link
            href="/experience"
            className="text-3xl font-bold leading-tight tracking-tight text-racered hover:opacity-60 cursor-thumbs-down"
          >
            Work
          </Link>
        </div>
      </main>
    </div>
  )
}
