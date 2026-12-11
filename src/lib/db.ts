import Dexie, { type Table } from 'dexie'
import { addToCatalog, clearAdded } from '../data/catalog'
import type { Folder, Perfume, Placement, ShelfItem } from '../data/types'

class WiffDB extends Dexie {
  /** the user's own record of a bottle: fill level, wears, rating, purchase. Kept even when the bottle leaves every folder */
  shelf!: Table<ShelfItem, string>
  folders!: Table<Folder, string>
  placements!: Table<Placement, [string, string]>
  settings!: Table<{ key: string; value: unknown }, string>
  /** perfumes added from Fragella; the seed catalogue is in code */
  perfumes!: Table<Perfume, string>

  constructor() {
    super('wiff')
    this.version(1).stores({
      shelf: 'perfumeId, addedAt',
      bucket: 'perfumeId, rank',
      parked: 'perfumeId',
      settings: 'key',
    })
    // v2: the shelf and wish list folders became user-made folders
    this.version(2)
      .stores({
        shelf: 'perfumeId, addedAt',
        bucket: null,
        parked: null,
        folders: 'id, order',
        placements: '[folderId+perfumeId], folderId, perfumeId, addedAt',
        settings: 'key',
      })
      .upgrade(async (tx) => {
        // bottles that were on the shelf move into one folder, so nothing disappears
        const owned = await tx.table<ShelfItem>('shelf').toArray()
        if (!owned.length) return
        const at = new Date().toISOString()
        await tx.table<Folder>('folders').put({ id: 'c_collection', name: 'Collection', order: 0, createdAt: at })
        await tx.table<Placement>('placements').bulkPut(owned.map((s) => ({ folderId: 'c_collection', perfumeId: s.perfumeId, addedAt: s.addedAt })))
      })
    // v3: perfumes added from Fragella
    this.version(3).stores({ perfumes: 'id' })
  }
}

export const db = new WiffDB()

const now = () => new Date().toISOString()
const today = () => new Date().toISOString().slice(0, 10)

/* ───────── perfumes added from Fragella ───────── */

/** run once before the first render, so folders and links to added perfumes resolve */
export async function loadAdded() {
  addToCatalog(await db.perfumes.toArray())
}
export async function addPerfume(p: Perfume) {
  await db.perfumes.put(p)
  addToCatalog([p])
}

/* ───────── folders ───────── */

export const BUILTIN_FOLDERS = ['men', 'women', 'unisex'] as const
export const isCustom = (id: string) => id.startsWith('c_')
export const clean = (name: string) => name.trim().replace(/\s+/g, ' ').slice(0, 40)

/** null when the name is fine, otherwise what is wrong with it */
export async function nameProblem(name: string, exceptId?: string): Promise<string | null> {
  const n = clean(name)
  if (!n) return 'Give the folder a name.'
  const taken = [...BUILTIN_FOLDERS.map((b) => ({ id: b, name: b })), ...(await db.folders.toArray())]
  if (taken.some((f) => f.id !== exceptId && f.name.toLowerCase() === n.toLowerCase())) return `There is already a folder called “${n}”.`
  return null
}

export async function createFolder(name: string): Promise<string> {
  const id = `c_${crypto.randomUUID().slice(0, 8)}`
  const last = await db.folders.orderBy('order').last()
  await db.folders.add({ id, name: clean(name), order: (last?.order ?? -1) + 1, createdAt: now() })
  return id
}
export const renameFolder = (id: string, name: string) => db.folders.update(id, { name: clean(name) })

/** deleting a folder never deletes the bottles' own records, only where they were sitting */
export async function deleteFolder(id: string) {
  await db.transaction('rw', db.folders, db.placements, db.settings, async () => {
    await db.placements.where('folderId').equals(id).delete()
    await db.folders.delete(id)
    const hidden = await getSetting<string[]>(HIDDEN_KEY, [])
    if (hidden.includes(id)) await setSetting(HIDDEN_KEY, hidden.filter((h) => h !== id))
  })
}

/** put a bottle in a folder; the first time it lands anywhere it gets its own record */
export async function placeIn(perfumeId: string, folderId: string) {
  await db.transaction('rw', db.shelf, db.placements, async () => {
    if (!(await db.shelf.get(perfumeId))) await db.shelf.put({ perfumeId, addedAt: now(), fillPct: 100, wears: [] })
    if (!(await db.placements.get([folderId, perfumeId]))) await db.placements.put({ folderId, perfumeId, addedAt: now() })
  })
}
export const removeFrom = (perfumeId: string, folderId: string) => db.placements.delete([folderId, perfumeId])
export async function moveTo(perfumeId: string, from: string, to: string) {
  await db.transaction('rw', db.shelf, db.placements, async () => {
    await placeIn(perfumeId, to)
    if (from !== to) await removeFrom(perfumeId, from)
  })
}
export async function togglePlacement(perfumeId: string, folderId: string) {
  if (await db.placements.get([folderId, perfumeId])) await removeFrom(perfumeId, folderId)
  else await placeIn(perfumeId, folderId)
}

/* ───────── the user's record of a bottle ───────── */

export const updateShelf = (id: string, patch: Partial<ShelfItem>) => db.shelf.update(id, patch)

export async function toggleWearToday(id: string) {
  const item = await db.shelf.get(id)
  if (!item) return
  const d = today()
  const wears = item.wears.includes(d) ? item.wears.filter((w) => w !== d) : [...item.wears, d]
  await db.shelf.update(id, { wears })
}

/* ───────── settings ───────── */

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  return ((await db.settings.get(key))?.value as T) ?? fallback
}
export const setSetting = (key: string, value: unknown) => db.settings.put({ key, value })
/** ids of folders the user hid from the home page */
export const HIDDEN_KEY = 'hiddenFolders'
export const HIDE_EMPTY_KEY = 'hideEmptyFolders'
/** the order of the home page icons, by id; ids it doesn't know (new folders) go to the end */
export const ORDER_KEY = 'desktopOrder'
/** notes.md, the user's own journal; lives in settings so backups carry it */
export const JOURNAL_KEY = 'journal'
export interface Journal {
  text: string
  at: string
}

export async function toggleHidden(id: string) {
  await db.transaction('rw', db.settings, async () => {
    const hidden = await getSetting<string[]>(HIDDEN_KEY, [])
    await setSetting(HIDDEN_KEY, hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id])
  })
}

/* ───────── backup ───────── */

export async function exportAll() {
  const [shelf, folders, placements, settings, perfumes] = await Promise.all([
    db.shelf.toArray(), db.folders.toArray(), db.placements.toArray(), db.settings.toArray(), db.perfumes.toArray(),
  ])
  return { app: 'wiff', version: 3, exportedAt: now(), shelf, folders, placements, settings, perfumes }
}

export async function importAll(data: Awaited<ReturnType<typeof exportAll>>) {
  if (data?.app !== 'wiff') throw new Error('Not a wiff backup file')
  // a version 1 backup has no folders: its shelf comes in as one folder, like the upgrade does
  const legacy = !data.folders
  const folders = data.folders ?? (data.shelf?.length ? [{ id: 'c_collection', name: 'Collection', order: 0, createdAt: now() }] : [])
  const placements = data.placements ?? (data.shelf ?? []).map((s) => ({ folderId: 'c_collection', perfumeId: s.perfumeId, addedAt: s.addedAt }))
  // a backup from before v3 has no added perfumes: keep the ones already here
  const perfumes = data.perfumes
  await db.transaction('rw', [db.shelf, db.folders, db.placements, db.settings, db.perfumes], async () => {
    await Promise.all([db.shelf.clear(), db.folders.clear(), db.placements.clear(), db.settings.clear()])
    if (perfumes) {
      await db.perfumes.clear()
      await db.perfumes.bulkPut(perfumes)
    }
    await db.shelf.bulkPut(data.shelf ?? [])
    await db.folders.bulkPut(folders)
    await db.placements.bulkPut(placements)
    await db.settings.bulkPut(legacy ? (data.settings ?? []).filter((s) => s.key !== 'defaultFilter') : (data.settings ?? []))
  })
  if (perfumes) {
    clearAdded()
    addToCatalog(perfumes)
  }
}

export async function resetAll() {
  await Promise.all([db.shelf.clear(), db.folders.clear(), db.placements.clear(), db.settings.clear(), db.perfumes.clear()])
  clearAdded()
}

/** two sample folders, so the home page has something to show */
export async function seedDemo() {
  const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 864e5).toISOString().slice(0, 10)
  await db.transaction('rw', db.shelf, db.folders, db.placements, async () => {
    await db.shelf.bulkPut([
      { perfumeId: 'dior-sauvage-edt', addedAt: '2026-01-02', sizeMl: 100, fillPct: 55, pricePaid: 112, purchaseDate: '2025-12-20', purchasedFrom: 'Selfridges', rating: 4, wears: [d(1), d(4), d(9), d(12), d(20)] },
      { perfumeId: 'hermes-terre-dhermes-edt', addedAt: '2026-02-11', sizeMl: 50, fillPct: 80, pricePaid: 85, rating: 5, impressions: 'Orange peel on warm stone.', wears: [d(2), d(6)] },
      { perfumeId: 'tom-ford-oud-wood-edp', addedAt: '2026-05-30', sizeMl: 30, fillPct: 90, pricePaid: 165, wears: [d(3)] },
    ])
    await db.folders.bulkPut([
      { id: 'c_demo-bedroom', name: 'Bedroom', order: 0, createdAt: '2026-01-02' },
      { id: 'c_demo-house2', name: 'House 2', order: 1, createdAt: '2026-01-03' },
    ])
    await db.placements.bulkPut([
      { folderId: 'c_demo-bedroom', perfumeId: 'dior-sauvage-edt', addedAt: '2026-01-02' },
      { folderId: 'c_demo-bedroom', perfumeId: 'tom-ford-oud-wood-edp', addedAt: '2026-05-30' },
      { folderId: 'c_demo-house2', perfumeId: 'hermes-terre-dhermes-edt', addedAt: '2026-02-11' },
    ])
  })
}
