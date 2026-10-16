'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sun, Moon, Archive, LayoutGrid, BarChart3 } from 'lucide-react'

export default function DiscoHeader({
  totalBottles,
  totalCapacity,
  unitCount,
  poppedCount = 0,
}: {
  totalBottles: number
  totalCapacity: number
  unitCount: number
  poppedCount?: number
}) {
  const [isOliveDark, setIsOliveDark] = useState(false)
  const pathname = usePathname()
  
  const isArchive = pathname === '/archive'
  const isDashboard = pathname === '/dashboard'
  const isCellar = pathname === '/'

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
    <header className="mb-10 relative">
      <div className="botanical-overlay" /> {/* Subtle Tile Backdrop */}
      
      <div className="theme-card bg-botanical-monochrome rounded-3xl p-6 md:p-8 relative overflow-hidden border-2 border-[var(--border-ink)] shadow-[4px_4px_0px_0px_var(--border-ink)]">
        
        {/* OTEC CONSULTING BRAND (Discreet Top Banner) */}
        <div className="flex justify-between items-center pb-4 mb-4 border-b border-[var(--border-ink)] opacity-75">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-[#7D8C6E]">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#7D8C6E]" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 22h20L12 2zm0 3.5L18.5 19H5.5L12 5.5z" />
            </svg>
            <span>OTEC CONSULTING</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)' }} className="text-[9px] font-bold opacity-50 uppercase">
            CELLAR LEDGER v1.2
          </span>
        </div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          
          {/* Left: Minimal Bottle Emblem + Title */}
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-[#E04F33] border-2 border-[#1C241B] flex items-center justify-center shrink-0 shadow-[3px_3px_0px_0px_#1C241B] hover:translate-y-[-1px] transition-transform"
            >
              <svg
                viewBox="0 0 80 80"
                className="w-11 h-11 md:w-14 md:h-14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="27" y="28" width="26" height="42" rx="6" fill="#1C241B" stroke="#F6F1E6" strokeWidth="2.5" />
                <rect x="35" y="10" width="10" height="20" rx="2" fill="#1C241B" stroke="#F6F1E6" strokeWidth="2.5" />
                <rect x="34" y="8" width="12" height="7" rx="1.5" fill="#D4E44A" stroke="#1C241B" strokeWidth="2" />
                <rect x="31" y="38" width="18" height="18" rx="2" fill="#F6F1E6" />
                <line x1="35" y1="44" x2="45" y2="44" stroke="#1C241B" strokeWidth="2" strokeLinecap="round" />
                <line x1="37" y1="49" x2="43" y2="49" stroke="#E04F33" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </Link>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  style={{ fontFamily: 'var(--font-mono)' }}
                  className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#7D8C6E]/20 text-[#7D8C6E] border border-[#7D8C6E]/30"
                >
                  {isArchive ? 'Popped Corks Archive' : isDashboard ? 'Cellar Dashboard' : 'Cellar Ledger'}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)' }} className="text-[10px] opacity-60">
                  • NATURAL INSPIRED
                </span>
              </div>

              <h1
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-3xl sm:text-4xl font-black tracking-tight leading-none"
              >
                Absolute Bottle Job
              </h1>

              <p className="text-xs mt-2 opacity-80 font-medium">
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
                slots ({unitCount} {unitCount === 1 ? 'unit' : 'units'}) •{' '}
                <span style={{ fontFamily: 'var(--font-mono)' }} className="font-bold">
                  {poppedCount}
                </span>{' '}
                popped
              </p>
            </div>
          </div>

          {/* Right: Page Navigation + Theme Toggle */}
          <div className="flex flex-wrap items-center gap-3 self-end lg:self-center">
            <Link
              href="/"
              className={`retro-btn flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-xs cursor-pointer ${
                isCellar
                  ? 'bg-[#E04F33] text-[#FFFDF9]'
                  : 'theme-recessed opacity-85 hover:opacity-100'
              }`}
            >
              <LayoutGrid size={15} strokeWidth={2.5} />
              <span>Active Cellar</span>
            </Link>

            <Link
              href="/dashboard"
              className={`retro-btn flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-xs cursor-pointer ${
                isDashboard
                  ? 'bg-[#E04F33] text-[#FFFDF9]'
                  : 'theme-recessed opacity-85 hover:opacity-100'
              }`}
            >
              <BarChart3 size={15} strokeWidth={2.5} />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/archive"
              className={`retro-btn flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-xs cursor-pointer ${
                isArchive
                  ? 'bg-[#E04F33] text-[#FFFDF9]'
                  : 'theme-recessed opacity-85 hover:opacity-100'
              }`}
            >
              <Archive size={15} strokeWidth={2.5} />
              <span>Cork Archive</span>
              <span
                style={{ fontFamily: 'var(--font-mono)' }}
                className="px-1.5 py-0.2 rounded-full bg-[#1C241B] text-[#F6F1E6] text-[10px]"
              >
                {poppedCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="retro-btn flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-xs cursor-pointer bg-[#D4E44A] text-[#1C241B]"
            >
              {isOliveDark ? (
                <>
                  <Sun size={15} strokeWidth={2.5} />
                  <span>Cream Mode</span>
                </>
              ) : (
                <>
                  <Moon size={15} strokeWidth={2.5} />
                  <span>Dark Olive</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
