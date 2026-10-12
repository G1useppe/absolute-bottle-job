export type FormattedWineDisplay = {
  eyebrow: string
  producerHeadline: string
  cuveeSubheadline: string | null
  grapePill: string
  stylePill: string
}

export function formatWineDisplay(wine: {
  winery: string
  name: string | null
  gi: string
  grapeVariety: string
  styleCategory: string
  vintage: number | null
}): FormattedWineDisplay {
  const producer = wine.winery.trim()
  const rawCuvee = (wine.name || '').trim()
  const gi = wine.gi.trim()
  const grape = wine.grapeVariety.trim()
  const style = (wine.styleCategory || 'Classic').trim()
  const vintageStr = wine.vintage ? String(wine.vintage) : 'NV'

  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

  let cuveeSubheadline: string | null = rawCuvee || null
  if (cuveeSubheadline) {
    const nCuvee = norm(cuveeSubheadline)
    if (
      nCuvee === norm(vintageStr) ||
      nCuvee === norm(producer) ||
      nCuvee === norm(gi) ||
      nCuvee === norm(grape)
    ) {
      cuveeSubheadline = null
    }
  }

  return {
    eyebrow: `${gi} • ${vintageStr}`,
    producerHeadline: producer,
    cuveeSubheadline,
    grapePill: grape,
    stylePill: style,
  }
}
