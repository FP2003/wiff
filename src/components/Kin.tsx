import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { byId, catalog, noteIndex, useCatalogVersion } from '../data/catalog'
import type { Perfume } from '../data/types'
import { ease } from './FolderPage'

const notesOf = (p: Perfume) => new Set([...p.notes.top, ...p.notes.heart, ...p.notes.base].map((n) => n.toLowerCase()))

/**
 * Related bottles, in the middle column of the perfume page.
 * By default: the ones sharing the most notes. With a note picked on the receipt: every other bottle that has it.
 */
export default function Kin({
  perfume: p,
  note,
  onClear,
  onOpen,
  trailing,
}: {
  perfume: Perfume
  note: string | null
  onClear: () => void
  onOpen: (id: string) => void
  /** sits on the same row as the Similar link, at the far right */
  trailing?: React.ReactNode
}) {
  const v = useCatalogVersion()
  const near = useMemo(() => {
    const mine = notesOf(p)
    return catalog
      .filter((q) => q.id !== p.id)
      .map((q) => ({ q, n: [...notesOf(q)].filter((x) => mine.has(x)).length }))
      .filter((x) => x.n >= 2)
      .sort((a, b) => b.n - a.n)
      .slice(0, 6)
  }, [p, v])

  // closed until asked for; a note picked on the receipt opens it by itself
  const [open, setOpen] = useState(false)
  const withNote = note ? (noteIndex.get(note.toLowerCase()) ?? []).filter((id) => id !== p.id).map((id) => byId.get(id)!) : []
  const items = note ? withNote.map((q) => ({ q, sub: q.house })) : near.map(({ q, n }) => ({ q, sub: `${n} in common` }))
  const none = !note && items.length === 0

  const shown = open || !!note

  return (
    <section aria-live="polite" className="mt-1">
      <div className="flex items-start justify-between gap-x-8">
        {!none && (
          <button
            type="button"
            onClick={() => {
              // with a note picked this goes back to the close ones, open
              if (note) {
                onClear()
                setOpen(true)
              } else setOpen((o) => !o)
            }}
            aria-expanded={shown}
            className="link"
          >
            Similar
          </button>
        )}
        {trailing && <div className="ml-auto min-w-0">{trailing}</div>}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {shown && !none && (
          <motion.div key={note ?? 'near'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease }} className="mt-4">
            {note && (
              <div className="flex items-baseline justify-between gap-4">
                <h2>Also with {note.toLowerCase()}</h2>
                <button type="button" onClick={onClear} className="link-quiet">
                  Show close ones
                </button>
              </div>
            )}
            <p className="text-muted">
              {note
                ? withNote.length
                  ? `${withNote.length} other ${withNote.length === 1 ? 'bottle' : 'bottles'}`
                  : 'Only in this one, so far'
                : 'By the notes they share'}
            </p>

          {items.length > 0 && (
            <ul className="mt-5 grid grid-cols-3 gap-x-3 gap-y-5">
              {items.map(({ q, sub }, i) => (
                <motion.li key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: i * 0.04, ease }}>
                  <button type="button" onClick={() => onOpen(q.id)} className="group block w-full text-left">
                    <span className="grid aspect-[4/5] place-items-center rounded-[18px] bg-tile transition-colors duration-500 group-hover:bg-tile-hover">
                      <img
                        src={q.photo}
                        alt=""
                        loading="lazy"
                        className="photo-blend size-[70%] object-contain transition-[translate,scale] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-1 group-hover:scale-[1.05]"
                      />
                    </span>
                    <span className="mt-2 block truncate">{q.name}</span>
                    <span className="block truncate text-muted">{sub}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
