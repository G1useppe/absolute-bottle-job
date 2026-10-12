export type MaturityStatus = 'HOLD' | 'IN_WINDOW' | 'DRINK_SOON' | 'PAST_PEAK'

export type MaturityInfo = {
  status: MaturityStatus
  label: string
  shortLabel: string
  windowText: string
  from: number | null
  until: number | null
  badgeClass: string
}

const LONG_AGING_GIS = new Set([
  'Saint-Estèphe',
  'Pauillac',
  'Saint-Julien',
  'Margaux',
  'Haut-Médoc',
  'Pessac-Léognan',
  'Pomerol',
  'Saint-Émilion / Saint-Émilion Grand Cru',
  'Barolo',
  'Barbaresco',
  'Brunello di Montalcino',
  'Taurasi',
  'Aglianico del Vulture',
  'Amarone della Valpolicella',
  'Valtellina Superiore',
  'Sforzato di Valtellina (Sfursat)',
  'Montefalco Sagrantino',
  'Hermitage',
  'Côte-Rôtie',
  'Cornas',
  'Châteauneuf-du-Pape',
  'Bandol',
  'Priorat',
  'Ribera del Duero',
  'Rioja',
  'Coonawarra',
  'Barossa Valley',
  'Eden Valley',
  'Napa Valley',
])

const AGING_WHITE_GIS = new Set([
  'Hunter Valley',
  'Clare Valley',
  'Eden Valley',
  'Tasmania',
  'Chablis / Chablis Grand Cru / Premier Cru',
  'Meursault',
  'Puligny-Montrachet',
  'Chassagne-Montrachet',
  'Sancerre',
  'Vouvray',
  'Savennières',
  'Alsace / Alsace Grand Cru',
  'Mosel',
  'Rheingau',
  'Wachau',
  'Kamptal',
  'Colli Tortonesi (Derthona / Timorasso)',
  'Verdicchio dei Castelli di Jesi',
  'Fiano di Avellino',
  'Greco di Tufo',
])

export function getMaturityInfo(wine: {
  vintage: number | null
  drinkFrom?: number | null
  drinkUntil?: number | null
  gi: string
  grapeVariety: string
  color: string
}): MaturityInfo {
  const currentYear = new Date().getFullYear()

  let from = wine.drinkFrom ?? null
  let until = wine.drinkUntil ?? null

  // Estimate a smart window if the user didn't enter explicit years
  if (wine.vintage && (!from || !until)) {
    const grape = wine.grapeVariety.toLowerCase()
    const isStructuredRed =
      LONG_AGING_GIS.has(wine.gi) ||
      grape.includes('cabernet') ||
      grape.includes('nebbiolo') ||
      grape.includes('sangiovese') ||
      grape.includes('aglianico') ||
      grape.includes('sagrantino') ||
      grape.includes('syrah') ||
      grape.includes('shiraz')

    const isAgingWhite =
      AGING_WHITE_GIS.has(wine.gi) ||
      grape.includes('semillon') ||
      grape.includes('riesling') ||
      grape.includes('chenin') ||
      grape.includes('timorasso')

    if (wine.color === 'Red' && isStructuredRed) {
      from = from ?? wine.vintage + 5
      until = until ?? wine.vintage + 18
    } else if (wine.color === 'Red') {
      from = from ?? wine.vintage + 2
      until = until ?? wine.vintage + 8
    } else if (wine.color === 'White' && isAgingWhite) {
      from = from ?? wine.vintage + 2
      until = until ?? wine.vintage + 12
    } else {
      // Fresh whites, Rosé, Orange, Sparkling
      from = from ?? wine.vintage
      until = until ?? wine.vintage + 4
    }
  }

  // Non-vintage (NV) without manual window defaults to In Window
  if (!from && !until) {
    return {
      status: 'IN_WINDOW',
      label: 'In Window (NV)',
      shortLabel: 'IN WINDOW',
      windowText: 'NV — Ready',
      from: null,
      until: null,
      badgeClass: 'bg-[#C8D63E] text-[#1C241B]',
    }
  }

  const effectiveFrom = from ?? currentYear
  const effectiveUntil = until ?? effectiveFrom + 5
  const windowText = `${effectiveFrom}–${effectiveUntil}`

  if (currentYear < effectiveFrom) {
    return {
      status: 'HOLD',
      label: `Hold (${windowText})`,
      shortLabel: 'HOLD',
      windowText,
      from: effectiveFrom,
      until: effectiveUntil,
      badgeClass: 'bg-[#1C241B] text-[#F6F1E6]',
    }
  }

  if (currentYear > effectiveUntil) {
    return {
      status: 'PAST_PEAK',
      label: `Past Peak (${windowText})`,
      shortLabel: 'PAST PEAK',
      windowText,
      from: effectiveFrom,
      until: effectiveUntil,
      badgeClass: 'bg-[#C93B2B] text-[#FFFDF9]',
    }
  }

  if (effectiveUntil - currentYear <= 1) {
    return {
      status: 'DRINK_SOON',
      label: `Drink Soon (${windowText})`,
      shortLabel: 'DRINK SOON',
      windowText,
      from: effectiveFrom,
      until: effectiveUntil,
      badgeClass: 'bg-[#E87A2E] text-[#1C241B]',
    }
  }

  return {
    status: 'IN_WINDOW',
    label: `In Window (${windowText})`,
    shortLabel: 'IN WINDOW',
    windowText,
    from: effectiveFrom,
    until: effectiveUntil,
    badgeClass: 'bg-[#C8D63E] text-[#1C241B]',
  }
}
