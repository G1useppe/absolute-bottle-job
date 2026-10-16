'use client'

import { useMemo } from 'react'
import { Wine, Calendar, TrendingUp, Globe2 } from 'lucide-react'

type WineItem = {
  id: number
  winery: string
  name: string | null
  gi: string
  grapeVariety: string
  styleCategory: string
  vintage: number | null
  drinkFrom: number | null
  drinkUntil: number | null
  quantity: number
  color: string
}

const WINE_COLORS = ['Red', 'White', 'Rosé', 'Sparkling Rosé', 'Orange', 'Sparkling', 'Dessert']

const badgeStyles: Record<string, string> = {
  Red: 'bg-[#7D212B]',
  White: 'bg-[#E9B842]',
  Rosé: 'bg-[#F0788C]',
  'Sparkling Rosé': 'bg-[#F39CBA]',
  Orange: 'bg-[#E87A2E]',
  Sparkling: 'bg-[#C8D63E]',
  Dessert: 'bg-[#D79A2A]',
}

// Map Regions: AUS, EUR, ROW
const geocodeGi = (gi: string): { lon: number, lat: number, country: string, map: 'AUS' | 'EUR' | 'ROW' } => {
  const norm = gi.toLowerCase()
  
  // Australia
  if (norm.match(/hunter|barossa|mclaren|margaret|victoria|tasmania|australia|yarra|clare|eden/)) return { lon: 135, lat: -32, country: 'Australia', map: 'AUS' }
  
  // Europe
  if (norm.match(/bordeaux|burgundy|rhône|rhone|champagne|chablis|saint-est|vacqueyras|châteauneuf|gigondas|loire|alsace|france|provence|languedoc|côte|sancerre/)) return { lon: 2.5, lat: 46.5, country: 'France', map: 'EUR' }
  if (norm.match(/amarone|valpolicella|chianti|barolo|tuscany|sicily|italy|barbaresco|brunello|piedmont|veneto|puglia/)) return { lon: 12.5, lat: 42.5, country: 'Italy', map: 'EUR' }
  if (norm.match(/rioja|priorat|ribera|spain|cava|jerez|navarra/)) return { lon: -4, lat: 40, country: 'Spain', map: 'EUR' }
  if (norm.match(/mosel|rheingau|germany|pfalz|rheinhessen/)) return { lon: 10, lat: 51, country: 'Germany', map: 'EUR' }
  if (norm.match(/portugal|douro|port|madeira/)) return { lon: -8, lat: 39.5, country: 'Portugal', map: 'EUR' }
  
  // Rest of World
  if (norm.match(/marlborough|otago|zealand|hawke|martinborough/)) return { lon: 174, lat: -41, country: 'New Zealand', map: 'ROW' }
  if (norm.match(/napa|sonoma|willamette|california|usa|washington|oregon/)) return { lon: -120, lat: 38, country: 'USA', map: 'ROW' }
  if (norm.match(/mendoza|argentina|patagonia/)) return { lon: -68, lat: -33, country: 'Argentina', map: 'ROW' }
  if (norm.match(/maldonado|canelones|montevideo|uruguay/)) return { lon: -55, lat: -34, country: 'Uruguay', map: 'ROW' }
  if (norm.match(/maipo|chile|colchagua|casablanca/)) return { lon: -71, lat: -34, country: 'Chile', map: 'ROW' }
  if (norm.match(/stellenbosch|swartland|africa|franschhoek|paarl/)) return { lon: 19, lat: -33.5, country: 'South Africa', map: 'ROW' }
  
  return { lon: -40, lat: 30, country: 'Unknown', map: 'ROW' }
}

export default function DashboardClient({ wines }: { wines: WineItem[] }) {
  const filteredWines = useMemo(() => wines.filter(w => w.quantity > 0), [wines])

  const dashboardStats = useMemo(() => {
    const total = filteredWines.reduce((sum, w) => sum + w.quantity, 0)
    
    const colorCounts = filteredWines.reduce((acc, w) => {
      acc[w.color] = (acc[w.color] || 0) + w.quantity
      return acc
    }, {} as Record<string, number>)

    const currentYear = new Date().getFullYear()
    let readyToDrink = 0
    let holding = 0

    filteredWines.forEach(w => {
      if (w.drinkFrom && w.drinkFrom > currentYear) {
        holding += w.quantity
      } else {
        readyToDrink += w.quantity
      }
    })

    const regions = new Map<string, { count: number, lon: number, lat: number, map: 'AUS'|'EUR'|'ROW' }>()
    filteredWines.forEach(w => {
      const geo = geocodeGi(w.gi)
      if (geo.country !== 'Unknown') {
        const existing = regions.get(geo.country) || { count: 0, lon: geo.lon, lat: geo.lat, map: geo.map }
        existing.count += w.quantity
        regions.set(geo.country, existing)
      }
    })

    const topRegions = Array.from(regions.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count)

    const vintages = filteredWines.map(w => w.vintage).filter((v): v is number => v !== null)
    const oldest = vintages.length > 0 ? Math.min(...vintages) : 'N/A'
    const newest = vintages.length > 0 ? Math.max(...vintages) : 'N/A'

    return { total, colorCounts, readyToDrink, holding, topRegions, oldest, newest }
  }, [filteredWines])

  // Map coordinate conversion helpers
  const getX = (lon: number) => ((lon + 180) / 360) * 100
  const getY = (lat: number) => ((-lat + 90) / 180) * 100

  // Reusable mini-map renderer that applies the optical zoom scaling
  const renderMapPanel = (title: string, targetMap: 'AUS'|'EUR'|'ROW', scale: number, originX: number, originY: number, minHeight: string) => {
    const pins = dashboardStats.topRegions.filter(r => r.map === targetMap)
    
    return (
      <div className={`relative flex-1 ${minHeight} w-full bg-[#111810] rounded-2xl overflow-hidden border-2 border-[var(--border-ink)] shadow-inner`}>
        <div className="absolute top-3 left-3 z-20 px-2.5 py-1 bg-[#1C241B]/90 rounded-md text-[10px] font-bold text-[#F6F1E6] shadow-sm border border-[var(--border-ink)]">
          {title}
        </div>
        
        {/* Zoomable Container Layer */}
        <div className="absolute inset-0 transition-transform" style={{ transformOrigin: `${originX}% ${originY}%`, transform: `scale(${scale})` }}>
          <div className="absolute inset-0 opacity-15 pointer-events-none" 
               style={{ 
                 backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg")', 
                 backgroundSize: '100% 100%', 
                 filter: 'invert(80%) sepia(20%) hue-rotate(50deg)' 
               }} 
          />
          {pins.map((region, i) => (
            // A 0x0 anchor point ensures absolute centering
            <div key={region.name} className="absolute w-0 h-0 flex items-center justify-center animate-in zoom-in" style={{ left: `${getX(region.lon)}%`, top: `${getY(region.lat)}%`, animationDelay: `${i * 100}ms` }}>
              {/* Un-scale the dots so they stay small even when the map blows up 5x */}
              <div className="flex flex-col items-center" style={{ transform: `scale(${1/scale})` }}>
                <div className="w-3.5 h-3.5 rounded-full bg-[#E04F33] border-2 border-[#1C241B] shadow-[0_0_10px_rgba(224,79,51,0.8)] animate-pulse" />
                <div className="mt-1.5 px-2 py-0.5 bg-[#1C241B] border border-[#F6F1E6]/20 rounded text-[10px] font-bold text-[#F6F1E6] shadow-md whitespace-nowrap">
                  {region.name}: {region.count}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 relative z-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="theme-card bg-botanical-monochrome p-6 rounded-3xl flex items-center justify-between border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_0px_var(--border-ink)]">
          <div>
            <p style={{ fontFamily: 'var(--font-mono)' }} className="text-[11px] font-bold opacity-60 uppercase">Total Bottles</p>
            <p style={{ fontFamily: 'var(--font-display)' }} className="text-4xl font-black mt-1">{dashboardStats.total}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#1C241B] text-[#D4E44A] flex items-center justify-center shadow-inner"><Wine size={24} /></div>
        </div>
        <div className="theme-card bg-botanical-monochrome p-6 rounded-3xl flex items-center justify-between border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_0px_var(--border-ink)]">
          <div>
            <p style={{ fontFamily: 'var(--font-mono)' }} className="text-[11px] font-bold opacity-60 uppercase">Drinking Window</p>
            <div className="mt-2 text-sm font-bold flex flex-col gap-1">
              <span className="text-[#C8D63E] flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#C8D63E]"/> {dashboardStats.readyToDrink} Ready Now</span>
              <span className="text-[#E9B842] flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#E9B842]"/> {dashboardStats.holding} Holding</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#1C241B] text-[#D4E44A] flex items-center justify-center shadow-inner"><Calendar size={24} /></div>
        </div>
        <div className="theme-card bg-botanical-monochrome p-6 rounded-3xl flex items-center justify-between border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_0px_var(--border-ink)]">
          <div>
            <p style={{ fontFamily: 'var(--font-mono)' }} className="text-[11px] font-bold opacity-60 uppercase">Vintage Spread</p>
            <p style={{ fontFamily: 'var(--font-display)' }} className="text-3xl font-black mt-1">{dashboardStats.oldest} <span className="opacity-40 text-xl">to</span> {dashboardStats.newest}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#1C241B] text-[#D4E44A] flex items-center justify-center shadow-inner"><TrendingUp size={24} /></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 theme-card bg-botanical-monochrome p-6 rounded-3xl relative overflow-hidden flex flex-col border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_0px_var(--border-ink)]">
          <div className="flex items-center justify-between mb-6 z-10">
            <p style={{ fontFamily: 'var(--font-mono)' }} className="text-[11px] font-bold opacity-60 uppercase">Regional Footprint</p>
            <Globe2 size={16} className="opacity-40" />
          </div>
          
          <div className="flex flex-col gap-4 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {/* 5.5x Zoom around Lon 5, Lat 46 */}
               {renderMapPanel('Europe', 'EUR', 5.5, 51.3, 24.5, 'min-h-[220px]')}
               
               {/* 4.5x Zoom around Lon 135, Lat -28 */}
               {renderMapPanel('Australia', 'AUS', 4.5, 87.5, 65.5, 'min-h-[220px]')}
            </div>
            {/* 1x Scale Global view for the rest */}
            {renderMapPanel('Rest of World (South America, NZ, USA, Africa)', 'ROW', 1, 50, 50, 'min-h-[260px]')}
          </div>
        </div>

        <div className="theme-card bg-botanical-monochrome p-6 rounded-3xl flex flex-col border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_0px_var(--border-ink)]">
          <p style={{ fontFamily: 'var(--font-mono)' }} className="text-[11px] font-bold opacity-60 uppercase mb-6">Style Distribution</p>
          <div className="flex-1 flex flex-col gap-5 mt-2">
            {WINE_COLORS.map(color => {
              const count = dashboardStats.colorCounts[color] || 0
              const percentage = dashboardStats.total > 0 ? (count / dashboardStats.total) * 100 : 0
              const colorClass = badgeStyles[color] || badgeStyles.Red
              
              if (count === 0) return null

              return (
                <div key={color}>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span>{color}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-3 w-full bg-[#1C241B] rounded-full overflow-hidden border border-[#1C241B]">
                    <div className={`h-full ${colorClass} transition-all duration-1000 ease-out`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
