'use client'

import { useEffect, useState } from 'react'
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
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          {/* Left: Minimal Bottle Emblem + Title */}
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-[#E04F33] border-2 border-[#1C241B] flex items-center justify-center shrink-0 shadow-[3px_3px_0px_0px_#1C241B]">
              <svg
                viewBox="0 0 80 80"
                className="w-11 h-11 md:w-14 md:h-14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Clean Bordeaux Bottle Silhouette */}
                <rect
                  x="27"
                  y="28"
                  width="26"
                  height="42"
                  rx="6"
                  fill="#1C241B"
                  stroke="#F6F1E6"
                  strokeWidth="2.5"
                />
                <rect
                  x="35"
                  y="10"
                  width="10"
                  height="20"
                  rx="2"
                  fill="#1C241B"
                  stroke="#F6F1E6"
                  strokeWidth="2.5"
                />
                {/* Foil Capsule */}
                <rect
                  x="34"
                  y="8"
                  width="12"
                  height="7"
                  rx="1.5"
                  fill="#D4E44A"
                  stroke="#1C241B"
                  strokeWidth="2"
                />
                {/* Minimalist Rectangular Estate Label */}
                <rect
                  x="31"
                  y="38"
                  width="18"
                  height="18"
                  rx="2"
                  fill="#F6F1E6"
                />
                <line
                  x1="35"
                  y1="44"
                  x2="45"
                  y2="44"
                  stroke="#1C241B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="37"
                  y1="49"
                  x2="43"
                  y2="49"
                  stroke="#E04F33"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  style={{ fontFamily: 'var(--font-mono)' }}
                  className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#D4E44A] text-[#1C241B] border-2 border-[#1C241B]"
                >
                  House Cellar Ledger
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
                {totalBottles === 1 ? 'bottle' : 'bottles'} resting across{' '}
                <span style={{ fontFamily: 'var(--font-mono)' }} className="font-bold">
                  {totalCapacity}
                </span>{' '}
                slots ({unitCount} {unitCount === 1 ? 'unit' : 'units'})
              </p>
            </div>
          </div>

          {/* Right: Cream / Olive Mode Toggle Button */}
          <div className="flex items-center self-end md:self-center">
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
