import { useSyncExternalStore } from 'react'
import type { Accord, Perfume, Seasons } from './types'

/**
 * Seed catalogue.
 * Notes below are a baseline; src/data/notes.json (checked against brand and
 * retailer pages) overrides notes, accords, seasons and ratings per slug when present.
 */

const verifiedFiles = import.meta.glob<Record<string, Partial<Perfume>>>('./notes.json', {
  eager: true,
  import: 'default',
})
const verified: Record<string, Partial<Perfume>> = verifiedFiles['./notes.json'] ?? {}

const a = (...pairs: [string, number][]): Accord[] => pairs.map(([name, strength]) => ({ name, strength }))
const s = (spring: number, summer: number, autumn: number, winter: number, day: number, night: number): Seasons => ({
  spring, summer, autumn, winter, day, night,
})

type Seed = Omit<Perfume, 'photo' | 'verified'>

const seeds: Seed[] = [
  {
    id: 'dior-sauvage-edt', name: 'Sauvage', house: 'Dior', gender: 'men', concentration: 'Eau de Toilette', year: 2015,
    perfumers: ['François Demachy'], tint: '#2f4a7a',
    notes: { top: ['Calabrian bergamot', 'Pepper'], heart: ['Sichuan pepper', 'Lavender', 'Pink pepper', 'Vetiver', 'Patchouli', 'Geranium', 'Elemi'], base: ['Ambroxan', 'Cedar', 'Labdanum'] },
    accords: a(['fresh spicy', 100], ['citrus', 78], ['aromatic', 66], ['amber', 58], ['woody', 52], ['lavender', 40]),
    seasons: s(80, 85, 60, 40, 90, 55), longevity: 4, projection: 4,
  },
  {
    id: 'chanel-bleu-de-chanel-edp', name: 'Bleu de Chanel', house: 'Chanel', gender: 'men', concentration: 'Eau de Parfum', year: 2014,
    perfumers: ['Jacques Polge'], tint: '#1c2540',
    notes: { top: ['Grapefruit', 'Lemon', 'Mint', 'Pink pepper', 'Bergamot', 'Aldehydes', 'Coriander'], heart: ['Ginger', 'Nutmeg', 'Jasmine', 'Melon'], base: ['Incense', 'Amber', 'Cedar', 'Sandalwood', 'Patchouli', 'Labdanum'] },
    accords: a(['citrus', 100], ['woody', 86], ['amber', 70], ['aromatic', 62], ['fresh spicy', 55], ['smoky', 38]),
    seasons: s(85, 70, 80, 60, 90, 70), longevity: 4, projection: 3,
  },
  {
    id: 'creed-aventus-edp', name: 'Aventus', house: 'Creed', gender: 'men', concentration: 'Eau de Parfum', year: 2010,
    perfumers: ['Olivier Creed', 'Erwin Creed'], tint: '#3c3a36',
    notes: { top: ['Pineapple', 'Bergamot', 'Blackcurrant', 'Apple'], heart: ['Birch', 'Patchouli', 'Moroccan jasmine', 'Rose'], base: ['Musk', 'Oakmoss', 'Ambergris', 'Vanilla'] },
    accords: a(['fruity', 100], ['smoky', 70], ['woody', 66], ['sweet', 55], ['musky', 48], ['citrus', 40]),
    seasons: s(90, 80, 70, 45, 90, 60), longevity: 4, projection: 4,
  },
  {
    id: 'ysl-y-edp', name: 'Y', house: 'Yves Saint Laurent', gender: 'men', concentration: 'Eau de Parfum', year: 2018,
    perfumers: ['Dominique Ropion'], tint: '#1f2b47',
    notes: { top: ['Apple', 'Ginger', 'Bergamot'], heart: ['Sage', 'Juniper berries', 'Geranium'], base: ['Amberwood', 'Tonka bean', 'Cedar', 'Vetiver', 'Olibanum'] },
    accords: a(['aromatic', 100], ['fresh spicy', 74], ['woody', 70], ['fruity', 60], ['amber', 52], ['sweet', 40]),
    seasons: s(85, 60, 85, 65, 85, 75), longevity: 4, projection: 4,
  },
  {
    id: 'armani-acqua-di-gio-profondo-edp', name: 'Acqua di Giò Profondo', house: 'Giorgio Armani', gender: 'men', concentration: 'Eau de Parfum', year: 2020,
    perfumers: ['Alberto Morillas'], tint: '#1e4a86',
    notes: { top: ['Sea notes', 'Aquozone', 'Bergamot', 'Green mandarin'], heart: ['Rosemary', 'Lavender', 'Cypress', 'Mastic'], base: ['Mineral notes', 'Musk', 'Patchouli', 'Amber'] },
    accords: a(['marine', 100], ['aromatic', 80], ['citrus', 66], ['fresh spicy', 50], ['mineral', 44], ['woody', 38]),
    seasons: s(80, 100, 45, 15, 95, 40), longevity: 4, projection: 3,
  },
  {
    id: 'versace-eros-edt', name: 'Eros', house: 'Versace', gender: 'men', concentration: 'Eau de Toilette', year: 2012,
    perfumers: ['Aurélien Guichard'], tint: '#1f8a95',
    notes: { top: ['Mint', 'Green apple', 'Lemon'], heart: ['Tonka bean', 'Ambroxan', 'Geranium'], base: ['Madagascar vanilla', 'Virginian cedar', 'Atlas cedar', 'Vetiver', 'Oakmoss'] },
    accords: a(['sweet', 100], ['vanilla', 82], ['fresh', 66], ['aromatic', 58], ['green', 46], ['amber', 40]),
    seasons: s(70, 45, 75, 80, 55, 95), longevity: 4, projection: 5,
  },
  {
    id: 'rabanne-1-million-edt', name: '1 Million', house: 'Rabanne', gender: 'men', concentration: 'Eau de Toilette', year: 2008,
    perfumers: ['Christophe Raynaud', 'Olivier Pescheux', 'Michel Girard'], tint: '#c9a046',
    notes: { top: ['Grapefruit', 'Mint', 'Blood mandarin'], heart: ['Rose', 'Cinnamon', 'Spicy notes'], base: ['Leather', 'Woody notes', 'Amber', 'Indian patchouli'] },
    accords: a(['warm spicy', 100], ['sweet', 84], ['leather', 66], ['amber', 60], ['citrus', 44], ['woody', 40]),
    seasons: s(45, 20, 85, 95, 50, 95), longevity: 4, projection: 4,
  },
  {
    id: 'jpg-le-male-elixir', name: 'Le Male Elixir', house: 'Jean Paul Gaultier', gender: 'men', concentration: 'Parfum', year: 2023,
    perfumers: ['Quentin Bisch', 'Natalie Gracia-Cetto'], tint: '#b07a2a',
    notes: { top: ['Lavender', 'Mint'], heart: ['Vanilla', 'Benzoin'], base: ['Honey', 'Tonka bean', 'Tobacco'] },
    accords: a(['sweet', 100], ['honey', 80], ['vanilla', 76], ['lavender', 60], ['tobacco', 52], ['balsamic', 44]),
    seasons: s(30, 10, 85, 100, 40, 100), longevity: 5, projection: 5,
  },
  {
    id: 'dior-homme-intense-edp', name: 'Dior Homme Intense', house: 'Dior', gender: 'men', concentration: 'Eau de Parfum', year: 2011,
    perfumers: ['François Demachy'], tint: '#8a5a24',
    notes: { top: ['Lavender'], heart: ['Iris', 'Ambrette', 'Pear'], base: ['Virginia cedar', 'Vetiver'] },
    accords: a(['iris', 100], ['powdery', 86], ['woody', 62], ['lavender', 50], ['musky', 44], ['sweet', 36]),
    seasons: s(55, 15, 95, 90, 60, 90), longevity: 4, projection: 3,
  },
  {
    id: 'hermes-terre-dhermes-edt', name: "Terre d'Hermès", house: 'Hermès', gender: 'men', concentration: 'Eau de Toilette', year: 2006,
    perfumers: ['Jean-Claude Ellena'], tint: '#c4642b',
    notes: { top: ['Orange', 'Grapefruit'], heart: ['Pepper', 'Pelargonium', 'Flint'], base: ['Vetiver', 'Cedar', 'Patchouli', 'Benzoin'] },
    accords: a(['citrus', 100], ['woody', 88], ['earthy', 64], ['mineral', 56], ['vetiver', 52], ['fresh spicy', 40]),
    seasons: s(85, 75, 80, 45, 95, 50), longevity: 4, projection: 3,
  },
  {
    id: 'prada-luna-rossa-carbon-edt', name: 'Luna Rossa Carbon', house: 'Prada', gender: 'men', concentration: 'Eau de Toilette', year: 2017,
    perfumers: ['Daniela Andrier'], tint: '#55585e',
    notes: { top: ['Bergamot', 'Pepper'], heart: ['Lavender', 'Metallic notes'], base: ['Ambroxan', 'Patchouli'] },
    accords: a(['lavender', 100], ['aromatic', 80], ['fresh spicy', 66], ['citrus', 56], ['amber', 46], ['metallic', 40]),
    seasons: s(85, 80, 60, 40, 95, 45), longevity: 3, projection: 3,
  },
  {
    id: 'valentino-born-in-roma-uomo-edt', name: 'Born in Roma Uomo', house: 'Valentino', gender: 'men', concentration: 'Eau de Toilette', year: 2019,
    perfumers: ['Guillaume Flavigny'], tint: '#d14f8b',
    notes: { top: ['Violet leaf', 'Salt', 'Mineral notes'], heart: ['Sage', 'Ginger'], base: ['Vetiver', 'Smoked woods', 'Vanilla'] },
    accords: a(['woody', 100], ['aromatic', 74], ['mineral', 62], ['green', 52], ['vanilla', 44], ['smoky', 40]),
    seasons: s(80, 55, 80, 55, 75, 80), longevity: 3, projection: 3,
  },
  {
    id: 'viktor-rolf-spicebomb-extreme-edp', name: 'Spicebomb Extreme', house: 'Viktor&Rolf', gender: 'men', concentration: 'Eau de Parfum', year: 2015,
    perfumers: ['Olivier Polge'], tint: '#9a6a32',
    notes: { top: ['Black pepper', 'Caraway'], heart: ['Cinnamon', 'Saffron', 'Lavender'], base: ['Tobacco', 'Bourbon vanilla'] },
    accords: a(['warm spicy', 100], ['tobacco', 82], ['vanilla', 76], ['sweet', 60], ['aromatic', 42], ['balsamic', 38]),
    seasons: s(20, 5, 90, 100, 35, 100), longevity: 5, projection: 4,
  },
  {
    id: 'armani-stronger-with-you-intensely-edp', name: 'Stronger With You Intensely', house: 'Emporio Armani', gender: 'men', concentration: 'Eau de Parfum', year: 2019,
    perfumers: ['Cécile Matton', 'Serge Majoullier'], tint: '#b2551c',
    notes: { top: ['Pink pepper', 'Juniper', 'Mandarin'], heart: ['Toffee', 'Cinnamon', 'Lavender', 'Sage'], base: ['Vanilla', 'Tonka bean', 'Amber', 'Suede'] },
    accords: a(['sweet', 100], ['vanilla', 84], ['amber', 70], ['warm spicy', 62], ['caramel', 56], ['lavender', 40]),
    seasons: s(30, 10, 95, 100, 45, 100), longevity: 5, projection: 4,
  },
  {
    id: 'tom-ford-oud-wood-edp', name: 'Oud Wood', house: 'Tom Ford', gender: 'unisex', concentration: 'Eau de Parfum', year: 2007,
    perfumers: ['Richard Herpin'], tint: '#4a3b2c',
    notes: { top: ['Rosewood', 'Cardamom', 'Chinese pepper'], heart: ['Oud', 'Sandalwood', 'Vetiver'], base: ['Tonka bean', 'Vanilla', 'Amber'] },
    accords: a(['oud', 100], ['woody', 92], ['warm spicy', 60], ['balsamic', 48], ['smoky', 44], ['amber', 40]),
    seasons: s(55, 25, 90, 85, 65, 80), longevity: 4, projection: 3,
  },
  {
    id: 'mfk-baccarat-rouge-540-edp', name: 'Baccarat Rouge 540', house: 'Maison Francis Kurkdjian', gender: 'unisex', concentration: 'Eau de Parfum', year: 2015,
    perfumers: ['Francis Kurkdjian'], tint: '#b3342f',
    notes: { top: ['Saffron', 'Jasmine'], heart: ['Amberwood', 'Ambergris'], base: ['Fir resin', 'Cedar'] },
    accords: a(['amber', 100], ['woody', 80], ['warm spicy', 62], ['sweet', 56], ['floral', 42], ['mineral', 36]),
    seasons: s(75, 55, 85, 80, 80, 85), longevity: 5, projection: 5,
  },
]

export const catalog: Perfume[] = seeds.map((p) => {
  const v = verified[p.id]
  return {
    ...p,
    ...(v ?? {}),
    // never let the verified file overwrite presentation fields
    id: p.id, name: p.name, house: p.house, gender: p.gender, tint: p.tint,
    photo: `/bottles/${p.id}.webp`,
    verified: Boolean(v),
  }
})

export const byId = new Map(catalog.map((p) => [p.id, p]))

/** every note across the catalogue → perfume ids that contain it */
export const noteIndex = new Map<string, string[]>()
const index = (p: Perfume) => {
  for (const n of new Set([...p.notes.top, ...p.notes.heart, ...p.notes.base].map((n) => n.toLowerCase())))
    noteIndex.set(n, [...(noteIndex.get(n) ?? []), p.id])
}
const unindex = (id: string) => {
  for (const [n, ids] of noteIndex) {
    const rest = ids.filter((x) => x !== id)
    if (rest.length) noteIndex.set(n, rest)
    else noteIndex.delete(n)
  }
}
catalog.forEach(index)

/* Perfumes added from Fragella live in IndexedDB and join the catalogue here, so every
   view that reads `catalog` / `byId` sees them. `useCatalogVersion` re-renders on a change. */

let version = 0
const listeners = new Set<() => void>()
const changed = () => {
  version++
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useCatalogVersion = () => useSyncExternalStore(subscribe, () => version)

export const seedCount = catalog.length

export function addToCatalog(ps: Perfume[]) {
  for (const p of ps) {
    if (byId.has(p.id)) {
      unindex(p.id)
      catalog.splice(catalog.findIndex((q) => q.id === p.id), 1, p)
    } else catalog.push(p)
    byId.set(p.id, p)
    index(p)
  }
  if (ps.length) changed()
}

/** drops every added perfume; the seed catalogue stays */
export function clearAdded() {
  const added = catalog.filter((p) => p.source)
  if (!added.length) return
  for (const p of added) {
    unindex(p.id)
    byId.delete(p.id)
  }
  catalog.splice(0, catalog.length, ...catalog.filter((p) => !p.source))
  changed()
}
