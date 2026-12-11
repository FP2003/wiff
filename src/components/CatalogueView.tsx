import { useDraggable } from '@dnd-kit/core'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { catalog, useCatalogVersion } from '../data/catalog'
import type { Folder, Gender, Perfume } from '../data/types'
import { togglePlacement } from '../lib/db'
import DragArea from './DragArea'
import FolderPage, { ease } from './FolderPage'
import FolderPicker from './FolderPicker'
import SearchBox from './SearchBox'
import Tile from './Tile'

/** a gender folder: that part of the catalogue, searchable, with bottles you can drag into your own folders */
export default function CatalogueView({
  gender,
  folders,
  placedIn,
  onOpen,
  onSettings,
  onLookUp,
  onBack,
}: {
  gender: Gender
  /** the folders you made */
  folders: Folder[]
  /** perfume id → ids of your folders it sits in */
  placedIn: Map<string, string[]>
  onOpen: (id: string) => void
  onSettings: () => void
  /** search Fragella for what the catalogue doesn't have */
  onLookUp: (q: string) => void
  onBack: () => void
}) {
  const [q, setQ] = useState('')
  const names = useMemo(() => new Map(folders.map((f) => [f.id, f.name])), [folders])
  const v = useCatalogVersion()
  const all = useMemo(() => catalog.filter((p) => p.gender === gender), [gender, v])
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return all
    return all.filter((p) =>
      [p.name, p.house, ...p.notes.top, ...p.notes.heart, ...p.notes.base, ...p.accords.map((a) => a.name)].join(' ').toLowerCase().includes(s),
    )
  }, [all, q])

  return (
    <DragArea folders={folders}>
      <FolderPage
        id={gender}
        title={gender}
        meta={all.length ? `${all.length} ${all.length === 1 ? 'fragrance' : 'fragrances'}` : 'Empty'}
        onBack={onBack}
        empty={all.length === 0}
        aside={
          all.length > 0 && <SearchBox perfumes={all} value={q} onChange={setQ} onOpen={onOpen} label={`Search ${gender}`} />
        }
      >
        <AnimatePresence mode="popLayout">
          {list.length === 0 ? (
            <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-muted">
              {all.length === 0 ? `No ${gender === 'women' ? 'women’s' : gender} fragrances in the catalogue yet.` : `Nothing with “${q}”. Try one note at a time.`}{' '}
              <button type="button" onClick={() => onLookUp(q.trim())} className="link text-ink">
                {q.trim().length >= 3 ? `Find “${q.trim()}” on Fragella` : 'Add one from Fragella'}
              </button>
            </motion.p>
          ) : (
            <motion.ul key="grid" className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
              {list.map((p, i) => (
                <motion.li key={p.id} layout="position" exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
                  <CatTile
                    perfume={p}
                    index={i}
                    folders={folders}
                    inFolders={placedIn.get(p.id) ?? []}
                    names={names}
                    onOpen={onOpen}
                    onSettings={onSettings}
                  />
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </FolderPage>
    </DragArea>
  )
}

function CatTile({
  perfume: p,
  index,
  folders,
  inFolders,
  names,
  onOpen,
  onSettings,
}: {
  perfume: Perfume
  index: number
  folders: Folder[]
  inFolders: string[]
  names: Map<string, string>
  onOpen: (id: string) => void
  onSettings: () => void
}) {
  // pointer/touch drag only; keyboard users have the Add to folder menu
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: `cat:${p.id}` })
  const { onKeyDown: _kbd, ...pointer } = listeners ?? {}
  const [menu, setMenu] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    const away = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setMenu(false)
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault() // the page's own Esc handler leaves a handled key alone
      setMenu(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [menu])
  const where = inFolders.map((id) => names.get(id)).filter(Boolean).join(', ')
  return (
    <div ref={setNodeRef} className={`touch-manipulation select-none transition-opacity ${isDragging ? 'opacity-30' : ''}`}>
      <Tile
        perfume={p}
        index={index}
        onOpen={() => onOpen(p.id)}
        buttonProps={pointer as React.ButtonHTMLAttributes<HTMLButtonElement>}
        meta={where || p.house}
        below={
          <div ref={wrap} className="relative">
            <div
              className={`mt-1 px-1 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 ${menu ? 'opacity-100' : 'opacity-0'}`}
            >
              <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} className="link">
                Add to folder
              </button>
            </div>
            {menu && (
              <div className="absolute left-0 top-full z-20 mt-1 w-56 max-w-[calc(100vw-40px)] rounded-2xl bg-surface p-1.5 shadow-[0_22px_44px_-18px_rgb(17_17_17/0.4),0_0_0_0.5px_var(--color-line)]">
                <FolderPicker
                  layout="list"
                  folders={folders}
                  memberOf={new Set(inFolders)}
                  onToggle={(fid) => togglePlacement(p.id, fid)}
                  onSettings={onSettings}
                />
              </div>
            )}
          </div>
        }
      />
    </div>
  )
}
