'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'

export default function DiscoHeader({
  totalBottles,
  totalCapacity,
  unitCount,
}: {
  totalBottles: number
  totalCapacity: number
  unitCount: number
}) {
  const [isOliveDark, setIsOliveDark] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('abj-theme')
    if (saved === 'olive') {
      document.documentElement.classList.add('dark')
      setIsOliveDark(true)
    }
  }, [])

  const toggleTheme = () => {
    const next = !isOliveDark
    setIsOliveDark(next)
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('abj-theme', 'olive')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('abj-theme', 'cream')
    }
  }

  return (
    <header className="mb-10">
      <div className="theme-card rounded-3xl p-6 md:p-8 relative overflow-hidden">
        {/* Decorative Corner Starbursts */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          {/* Left: Mascot SVG + Groovy Title */}
          <div className="flex items-center gap-5">
            {/* Custom Illustrated Disco Wine Bottle & Olive Mascot */}
            <motion.div
              whileHover={{ rotate: [-4, 6, -4], scale: 1.05 }}
              transition={{ duration: 0.4 }}
              className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-[#E04F33] border-2 border-[#1C241B] flex items-center justify-center shrink-0 shadow-[3px_3px_0px_0px_#1C241B]"
            >
              <svg
                viewBox="0 0 100 100"
                className="w-16 h-16 md:w-20 md:h-20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Disco Starburst Behind Bottle */}
                <path
                  d="M50 6L56 24L74 14L66 32L86 34L70 46L86 60L66 62L74 80L56 70L50 88L44 70L26 80L34 62L14 60L30 46L14 34L34 32L26 14L44 24L50 6Z"
                  fill="#D4E44A"
                  stroke="#1C241B"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                {/* Tilted Wine Bottle */}
                <g transform="rotate(-14 50 52)">
                  {/* Bottle Body */}
                  <rect
                    x="37"
                    y="38"
                    width="26"
                    height="46"
                    rx="8"
                    fill="#1C241B"
                    stroke="#FFFDF9"
                    strokeWidth="2.5"
                  />
                  {/* Bottle Neck */}
                  <rect
                    x="44"
                    y="18"
                    width="12"
                    height="22"
                    rx="3"
                    fill="#1C241B"
                    stroke="#FFFDF9"
                    strokeWidth="2.5"
                  />
                  {/* Foil Capsule */}
                  <rect
                    x="43"
                    y="15"
                    width="14"
                    height="10"
                    rx="2"
                    fill="#E04F33"
                    stroke="#FFFDF9"
                    strokeWidth="2"
                  />
                  {/* Funky Cream Label with Smile */}
                  <rect
                    x="40"
                    y="48"
                    width="20"
                    height="22"
                    rx="3"
                    fill="#F6F1E6"
                  />
                  <circle cx="46" cy="56" r="2" fill="#1C241B" />
                  <circle cx="54" cy="56" r="2" fill="#1C241B" />
                  <path
                    d="M45 62C47 65 53 65 55 62"
                    stroke="#1C241B"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </motion.div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  style={{ fontFamily: 'var(--font-mono)' }}
                  className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#D4E44A] text-[#1C241B] border-2 border-[#1C241B]"
                >
                  House Cellar Club
                </span>
                <span
                  style={{ fontFamily: 'var(--font-mono)' }}
                  className="text-xs opacity-75"
                >
                  • EST. HOME SERVER
                </span>
              </div>

              <h1
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-3xl sm:text-5xl font-black tracking-tight leading-none"
              >
                Absolute Bottle Job
              </h1>

              <p className="text-sm mt-2 opacity-80 font-medium">
                <span
                  style={{ fontFamily: 'var(--font-mono)' }}
                  className="font-bold underline decoration-2 decoration-[#E04F33]"
                >
                  {totalBottles}
                </span>{' '}
                {totalBottles === 1 ? 'bottle' : 'bottles'} chillin&apos; across{' '}
                <span style={{ fontFamily: 'var(--font-mono)' }} className="font-bold">
                  {totalCapacity}
                </span>{' '}
                slots ({unitCount} {unitCount === 1 ? 'unit' : 'units'})
              </p>
            </div>
          </div>

          {/* Right: Rotating Stamp + Cream/Olive Theme Toggle */}
          <div className="flex items-center gap-4 self-end md:self-center">
            {/* Spinning Disco Seal */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
              className="hidden sm:flex w-16 h-16 items-center justify-center relative"
              title="Uncork Good Times"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="#D4E44A"
                  stroke="#1C241B"
                  strokeWidth="4"
                  strokeDasharray="8 4"
                />
                <circle cx="50" cy="50" r="32" fill="#1C241B" />
                <text
                  x="50"
                  y="47"
                  textAnchor="middle"
                  fill="#F6F1E6"
                  fontSize="11"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  UNCORK
                </text>
                <text
                  x="50"
                  y="60"
                  textAnchor="middle"
                  fill="#D4E44A"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  VIBES
                </text>
              </svg>
            </motion.div>

            {/* Cream / Olive Mode Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="retro-btn flex items-center gap-2.5 px-4 py-2.5 rounded-full font-bold text-xs cursor-pointer bg-[#D4E44A] text-[#1C241B]"
            >
              {isOliveDark ? (
                <>
                  <Sun size={16} strokeWidth={2.5} />
                  <span>Cream Mode</span>
                </>
              ) : (
                <>
                  <Moon size={16} strokeWidth={2.5} />
                  <span>Olive Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
