import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import CatalogueView from './components/CatalogueView'
import Desktop, { type DesktopItem } from './components/Desktop'
import DetailDialog from './components/DetailDialog'
import FolderView from './components/FolderView'
import type { FolderId } from './components/FolderPage'
import NotesView from './components/NotesView'
import SettingsView from './components/SettingsView'
import { PurchaseSheet } from './components/Sheets'
import { byId, catalog, useCatalogVersion } from './data/catalog'
import type { Gender } from './data/types'
import { BUILTIN_FOLDERS, HIDDEN_KEY, HIDE_EMPTY_KEY, JOURNAL_KEY, ORDER_KEY, db, isCustom, seedDemo, setSetting, type Journal } from './lib/db'

const fixed = ['notes', 'settings']
/** custom folder ids are checked once the folders have loaded */
const readFolder = (): FolderId | null => {
  const f = new URLSearchParams(location.search).get('f')
  return f && ([...BUILTIN_FOLDERS, ...fixed].includes(f) || isCustom(f)) ? f : null
}
const urlFor = (f: FolderId | null) => {
  const sp = new URLSearchParams(location.search)
  sp.delete('tab')
  if (f) sp.set('f', f)
  else sp.delete('f')
  const q = sp.toString()
  return location.pathname + (q ? `?${q}` : '') + location.hash
}

export default function App() {
  // ?f=<folder> is the open folder; no f is the desktop
  const [folder, setFolder] = useState<FolderId | null>(readFolder)
  const [returnTo, setReturnTo] = useState<FolderId | null>(null)
  const folderRef = useRef(folder)
  folderRef.current = folder
  // #p=<slug> deep-links straight into a perfume
  const [openId, setOpenId] = useState<string | null>(() => new URLSearchParams(location.hash.slice(1)).get('p'))
  const [sheetId, setSheetId] = useState<string | null>(null)
  // what a catalogue search found nothing for, carried to the Fragella search in settings
  const [lookFor, setLookFor] = useState('')
  // bumps when a perfume is added from Fragella
  const catalogV = useCatalogVersion()

  useEffect(() => {
    const onHash = () => setOpenId(new URLSearchParams(location.hash.slice(1)).get('p'))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    history.replaceState(history.state, '', location.pathname + location.search + (openId ? `#p=${openId}` : ''))
  }, [openId])

  const go = useCallback((f: FolderId) => {
    history.pushState({ wiff: f }, '', urlFor(f))
    setFolder(f)
    window.scrollTo({ top: 0 })
  }, [])
  const back = useCallback(() => {
    const cur = folderRef.current
    if (!cur) return
    setReturnTo(cur)
    // came here from the desktop: step back in history so the browser's back button stays in sync
    if (history.state?.wiff) history.back()
    else {
      history.replaceState(null, '', urlFor(null))
      setFolder(null)
    }
  }, [])
  useEffect(() => {
    const onPop = () => {
      const next = readFolder()
      if (!next && folderRef.current) setReturnTo(folderRef.current)
      setFolder(next)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !folderRef.current || e.defaultPrevented) return
      if (document.querySelector('dialog[open]')) return // the perfume page or a sheet handles its own Esc
      const t = e.target as HTMLElement
      if (t.matches('input, textarea')) return t.blur()
      back()
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('keydown', onKey)
    }
  }, [back])

  // undefined while loading
  const folders = useLiveQuery(() => db.folders.orderBy('order').toArray(), [])
  const placements = useLiveQuery(() => db.placements.orderBy('addedAt').toArray(), [])
  const shelfRows = useLiveQuery(() => db.shelf.toArray(), [])
  const hiddenList = useLiveQuery(async () => ((await db.settings.get(HIDDEN_KEY))?.value as string[] | undefined) ?? [], [])
  const hideEmpty = useLiveQuery(async () => ((await db.settings.get(HIDE_EMPTY_KEY))?.value as boolean | undefined) ?? false, [])
  const savedOrder = useLiveQuery(async () => ((await db.settings.get(ORDER_KEY))?.value as string[] | undefined) ?? [], [])
  // undefined while loading, null when nothing has been written yet
  const journal = useLiveQuery(async () => ((await db.settings.get(JOURNAL_KEY))?.value as Journal | undefined) ?? null, [])

  useEffect(() => {
    // dev convenience: /?demo fills two sample folders
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('demo')) seedDemo()
  }, [])

  const mine = useMemo(() => folders ?? [], [folders])
  const shelf = useMemo(() => new Map((shelfRows ?? []).map((s) => [s.perfumeId, s])), [shelfRows])
  // perfume ids in each of your folders, and the folders each perfume is in
  const { inFolder, placedIn } = useMemo(() => {
    const inFolder = new Map<string, string[]>()
    const placedIn = new Map<string, string[]>()
    for (const pl of placements ?? []) {
      if (!byId.has(pl.perfumeId)) continue
      inFolder.set(pl.folderId, [...(inFolder.get(pl.folderId) ?? []), pl.perfumeId])
      placedIn.set(pl.perfumeId, [...(placedIn.get(pl.perfumeId) ?? []), pl.folderId])
    }
    return { inFolder, placedIn }
  }, [placements, catalogV])

  // a link to a folder that was deleted goes home
  useEffect(() => {
    if (folders && folder && isCustom(folder) && !folders.some((f) => f.id === folder)) {
      history.replaceState(null, '', urlFor(null))
      setFolder(null)
    }
  }, [folders, folder])

  const closeDetail = useCallback(() => setOpenId(null), [])
  const closeSheet = useCallback(() => setSheetId(null), [])

  // what sits on the home page, and what fans out of each folder on hover
  const { items, counts, allIds } = useMemo(() => {
    const photo = (id: string) => byId.get(id)!.photo
    const counts = new Map<string, number>()
    const items: DesktopItem[] = []
    const hidden = new Set(hiddenList ?? [])
    for (const g of BUILTIN_FOLDERS) {
      const ps = catalog.filter((p) => p.gender === (g as Gender))
      counts.set(g, ps.length)
      items.push({ id: g, title: g, photos: ps.slice(0, 3).map((p) => p.photo), count: ps.length })
    }
    for (const f of mine) {
      const ids = inFolder.get(f.id) ?? []
      counts.set(f.id, ids.length)
      items.push({ id: f.id, title: f.name, photos: ids.slice(-3).map(photo), count: ids.length })
    }
    items.push({ id: 'notes', title: 'notes.md', photos: [] }, { id: 'settings', title: 'settings', photos: [] })
    // the user's order first; anything it doesn't know yet (a new folder) follows in the default order
    const rank = new Map((savedOrder ?? []).map((id, i) => [id, i]))
    const sorted = [...items].sort((a, b) => (rank.get(a.id) ?? 1e6) - (rank.get(b.id) ?? 1e6))
    const shown = sorted.filter((it) => !hidden.has(it.id) && !(hideEmpty && it.count === 0))
    return { items: shown, counts, allIds: sorted.map((i) => i.id) }
  }, [mine, inFolder, hiddenList, hideEmpty, savedOrder, catalogV])

  const hiddenSet = useMemo(() => new Set(hiddenList ?? []), [hiddenList])
  const currentFolder = folder && isCustom(folder) ? mine.find((f) => f.id === folder) : undefined
  const folderName = folder === 'notes' ? 'notes.md' : currentFolder?.name ?? folder ?? ''

  const toSettings = () => go('settings')
  // hidden icons keep their place: the shown ones are re-dealt into the slots the shown ones held
  const reorder = (shownIds: string[]) => {
    const shown = new Set(shownIds)
    let n = 0
    setSetting(ORDER_KEY, allIds.map((id) => (shown.has(id) ? shownIds[n++] : id)))
  }

  const view = () => {
    switch (folder) {
      case null:
        return <Desktop items={items} written={!!journal?.text} returnTo={returnTo} onOpen={go} onReorder={reorder} />
      case 'men':
      case 'women':
      case 'unisex':
        return (
          <CatalogueView
            gender={folder}
            folders={mine}
            placedIn={placedIn}
            onOpen={setOpenId}
            onSettings={toSettings}
            onLookUp={(q) => {
              setLookFor(q)
              go('settings')
            }}
            onBack={back}
          />
        )
      case 'notes':
        return journal === undefined ? null : <NotesView journal={journal} onBack={back} />
      case 'settings':
        return (
          <SettingsView
            folders={mine}
            counts={counts}
            hidden={hiddenSet}
            hideEmpty={!!hideEmpty}
            onOpenFolder={go}
            onOpenPerfume={setOpenId}
            lookFor={lookFor}
            onBack={back}
          />
        )
      default:
        return currentFolder ? (
          <FolderView
            folder={currentFolder}
            perfumeIds={inFolder.get(currentFolder.id) ?? []}
            shelf={shelf}
            others={mine.filter((f) => f.id !== currentFolder.id)}
            onOpen={setOpenId}
            onBack={back}
          />
        ) : null
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <AnimatePresence mode="wait" initial={false}>
          <motion.main key={folder ?? 'desktop'}>{view()}</motion.main>
        </AnimatePresence>

        <AnimatePresence>
          {openId && byId.has(openId) && (
            <DetailDialog
              key={openId}
              id={openId}
              // your record of the bottle shows while it sits in one of your folders
              shelf={placedIn.has(openId) ? shelf.get(openId) : undefined}
              folders={mine}
              memberOf={new Set(placedIn.get(openId))}
              onClose={closeDetail}
              onOpen={setOpenId}
              onEditPurchase={setSheetId}
              onSettings={() => {
                setOpenId(null)
                go('settings')
              }}
              folder={folder}
              folderName={folderName}
              onHome={() => {
                setOpenId(null)
                back()
              }}
            />
          )}
        </AnimatePresence>
      </LayoutGroup>
      {sheetId && <PurchaseSheet key={sheetId} id={sheetId} item={shelf.get(sheetId)} onClose={closeSheet} />}
    </MotionConfig>
  )
}
