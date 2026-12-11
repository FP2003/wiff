import type { Gender, Perfume, Seasons } from '../data/types'

/**
 * Fragella (api.fragella.com): a fragrance database with a keyed REST API.
 * Each successful search uses one request from the plan (free: 20 a month); /usage is free.
 * Nothing is fetched again after a perfume is added: the mapped record is kept in IndexedDB.
 */
const BASE = 'https://api.fragella.com/api/v1'

/* ───────── the API key: per browser, never in backups ───────── */

const KEY = 'wiff.fragellaKey'
export function getKey(): string {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}
export function setKey(k: string) {
  try {
    if (k) localStorage.setItem(KEY, k)
    else localStorage.removeItem(KEY)
  } catch {
    /* private window: the key lasts until the page closes */
  }
}

/* ───────── calls ───────── */

type Named = { name?: string; score?: number }
/** one fragrance as Fragella returns it; every scalar comes as a string */
export interface FgFragrance {
  _id?: string
  Name?: string
  Brand?: string
  Year?: string
  Gender?: string
  OilType?: string
  perfumers?: string
  'Image URL'?: string
  'Image URL Transparent'?: string
  Longevity?: string
  Sillage?: string
  'General Notes'?: string[]
  'Main Accords'?: string[]
  'Main Accords Percentage'?: Record<string, string>
  Notes?: { Top?: (Named | string)[]; Middle?: (Named | string)[]; Base?: (Named | string)[] }
  'Season Ranking'?: Named[]
  'Occasion Ranking'?: Named[]
}

export class FragellaError extends Error {}

async function get<T>(key: string, path: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(BASE + path, { headers: { 'x-api-key': key } })
  } catch {
    throw new FragellaError('Couldn’t reach Fragella. Check your connection.')
  }
  if (res.status === 401 || res.status === 403) throw new FragellaError('Fragella didn’t accept the API key.')
  if (res.status === 429 || res.status === 402) throw new FragellaError('No searches left on this key this month.')
  if (!res.ok) throw new FragellaError(`Fragella answered ${res.status}. Try again later.`)
  return res.json() as Promise<T>
}

export async function search(key: string, q: string): Promise<FgFragrance[]> {
  const r = await get<FgFragrance[] | { data: FgFragrance[] }>(key, `/fragrances?search=${encodeURIComponent(q)}&limit=10&product_type=perfume`)
  return Array.isArray(r) ? r : (r.data ?? [])
}

export interface Usage {
  remaining: number
  limit: number
}
/** free: doesn't use a request */
export async function usage(key: string): Promise<Usage | null> {
  const r = await get<{ limit?: { total_effective_limit?: number }; usage?: { requests_remaining?: number } }>(key, '/usage')
  const remaining = r.usage?.requests_remaining
  const limit = r.limit?.total_effective_limit
  return typeof remaining === 'number' && typeof limit === 'number' ? { remaining, limit } : null
}

/* ───────── Fragella's record → a wiff perfume ───────── */

const slug = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const idFor = (f: FgFragrance) => 'fg-' + slug(f._id || `${f.Brand ?? ''} ${f.Name ?? ''}`)

const gender = (g = ''): Gender => {
  const s = g.toLowerCase()
  if (/wom|fem/.test(s)) return 'women'
  if (/\bm(e|a)n|male|masc/.test(s)) return 'men'
  return 'unisex'
}

const noteNames = (ns?: (Named | string)[]) =>
  (ns ?? []).map((n) => (typeof n === 'string' ? n : (n.name ?? ''))).map((n) => n.trim()).filter(Boolean)

/** Fragella gives longevity and sillage as words; wiff draws them as 1–5 dots */
const LONGEVITY: Record<string, number> = { poor: 1, weak: 2, moderate: 3, 'long lasting': 4, 'very long lasting': 5 }
const SILLAGE: Record<string, number> = { intimate: 1, soft: 2, moderate: 3, strong: 4, enormous: 5 }
const fromWords = (table: Record<string, number>, w?: string) => (w ? table[w.trim().toLowerCase()] : undefined)

/** accord strength comes as a word; the receipt draws a 0–100 bar */
const STRENGTH: Record<string, number> = { dominant: 100, prominent: 80, moderate: 60, subtle: 40 }

/** a ranking's scores, scaled so its best entry is 100 */
const scaled = (r?: Named[]) => {
  const out = new Map<string, number>()
  const scores = (r ?? []).filter((x) => x.name && typeof x.score === 'number')
  const max = Math.max(0, ...scores.map((x) => x.score!))
  if (max > 0) for (const x of scores) out.set(x.name!.toLowerCase(), Math.round((x.score! / max) * 100))
  return out
}

export function toPerfume(f: FgFragrance): Perfume {
  const top = noteNames(f.Notes?.Top)
  const heart = noteNames(f.Notes?.Middle)
  const base = noteNames(f.Notes?.Base)
  const general = noteNames(f['General Notes'])
  const flatNotes = !top.length && !heart.length && !base.length && general.length > 0

  const words = f['Main Accords Percentage'] ?? {}
  const wordFor = (a: string) => Object.entries(words).find(([k]) => k.toLowerCase() === a.toLowerCase())?.[1]
  // the list is ordered by prominence; a word Fragella hasn't documented sits just under the accord before it
  let prev = 112
  const accords = (f['Main Accords'] ?? []).slice(0, 8).map((name) => {
    const strength = STRENGTH[wordFor(name)?.trim().toLowerCase() ?? ''] ?? Math.max(20, prev - 12)
    prev = strength
    return { name: name.toLowerCase(), strength }
  })

  const season = scaled(f['Season Ranking'])
  const occasion = scaled(f['Occasion Ranking'])
  const seasons: Partial<Seasons> = {
    spring: season.get('spring'),
    summer: season.get('summer'),
    autumn: season.get('autumn') ?? season.get('fall'),
    winter: season.get('winter'),
    day: occasion.get('day'),
    night: occasion.get('night'),
  }

  const year = Number.parseInt(f.Year ?? '', 10)
  return {
    id: idFor(f),
    name: f.Name?.trim() || 'Untitled',
    house: f.Brand?.trim() || 'Unknown house',
    gender: gender(f.Gender),
    concentration: f.OilType?.trim() ?? '',
    year: year > 1700 ? year : undefined,
    perfumers: (f.perfumers ?? '').split(';').map((s) => s.trim()).filter(Boolean),
    photo: f['Image URL Transparent'] || f['Image URL'] || '',
    notes: flatNotes ? { top: [], heart: general, base: [] } : { top, heart, base },
    flatNotes: flatNotes || undefined,
    accords,
    seasons,
    longevity: fromWords(LONGEVITY, f.Longevity),
    projection: fromWords(SILLAGE, f.Sillage),
    source: 'fragella',
  }
}
