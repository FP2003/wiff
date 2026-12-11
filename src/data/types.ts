export type Gender = 'men' | 'women' | 'unisex'

export interface Accord {
  name: string
  strength: number
}

export interface Seasons {
  spring: number
  summer: number
  autumn: number
  winter: number
  day: number
  night: number
}

export interface Perfume {
  id: string
  name: string
  house: string
  gender: Gender
  concentration: string
  year?: number
  perfumers?: string[]
  photo: string
  /** hex used for glows and accents */
  tint?: string
  notes: { top: string[]; heart: string[]; base: string[] }
  /** the source lists notes without a pyramid; they sit in `heart` and print as NOTES */
  flatNotes?: boolean
  accords: Accord[]
  /** a value is missing when the source has nothing for it */
  seasons: Partial<Seasons>
  longevity?: number
  projection?: number
  verified?: boolean
  /** set on perfumes added from an outside database; the seed catalogue has none */
  source?: 'fragella'
}

export interface ShelfItem {
  perfumeId: string
  addedAt: string
  sizeMl?: number
  fillPct?: number
  pricePaid?: number
  purchaseDate?: string
  purchasedFrom?: string
  rating?: number
  impressions?: string
  wears: string[]
}

/** a folder the user made ("bedroom", "house 2"); the catalogue folders men / women / unisex are built in */
export interface Folder {
  id: string
  name: string
  order: number
  createdAt: string
}

/** a perfume sitting in a folder; a perfume can sit in several */
export interface Placement {
  folderId: string
  perfumeId: string
  addedAt: string
}
