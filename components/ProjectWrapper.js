'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import Link from 'next/link'
import { palettes } from '../assets/palettes'

// Context for sharing palette with children
export const PaletteContext = createContext(null)
export const usePalette = () => useContext(PaletteContext)

export default function ProjectWrapper({ pageTitle, children, action, hideStripes = false }) {
  // Use state to ensure consistent palette between server and client
  const [selectedPalette, setSelectedPalette] = useState(palettes[0].colors)

  useEffect(() => {
    // Randomize palette only on client side
    const randomIndex = Math.floor(Math.random() * palettes.length)
    setSelectedPalette(palettes[randomIndex].colors)
  }, [])

  return (
    <PaletteContext.Provider value={selectedPalette}>
    {/* Side padding keeps the content off the vertical stripes */}
    <div className={`min-h-screen py-10 bg-mycream bg-paper flex flex-col font-body text-ink z-0 ${hideStripes ? '' : 'pl-[82px] pr-4 sm:px-24'}`}>
      {!hideStripes && <>
        {/* Left vertical stripes */}
        <svg
          className="fixed top-0 pointer-events-none z-10"
          style={{ width: '66px', height: '100vh', left: '0' }}
          viewBox="0 0 66 100"
          preserveAspectRatio="none"
        >
          <rect x="0" y="0" width="22" height="100" fill={selectedPalette[0]} />
          <rect x="22" y="0" width="22" height="100" fill={selectedPalette[1]} />
          <rect x="44" y="0" width="22" height="100" fill={selectedPalette[2]} />
        </svg>
      </>}
      <header className="w-full max-w-6xl mx-auto font-bold">
        <div className="flex flex-col items-start gap-1 text-sm">
          <Link href="/" className="hover:text-racered">← Home</Link>
          {action}
        </div>
        <h1 className="mt-8 text-5xl leading-none tracking-tighter sm:text-7xl text-racered first-letter:uppercase">
          {pageTitle}
        </h1>
      </header>
      <div className="z-20 flex flex-col items-center gap-10 pt-10">
        {children}
      </div>
    </div>
    </PaletteContext.Provider>
  )
}
