import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { byId } from '../data/catalog'
import type { Folder, ShelfItem } from '../data/types'
import { toggleWearToday, togglePlacement, updateShelf } from '../lib/db'
import { hasModel } from '../lib/models'
import { FolderMenu } from './FolderPicker'
import { Crumb, Glyph, PathSep, WiffIcon, type FolderId } from './FolderPage'
import { CheckIcon, PauseIcon, PlayIcon } from './Icons'
import Kin from './Kin'
import Receipt from './Receipt'

const Bottle3D = lazy(() => import('./Bottle3D'))
const ease = [0.16, 1, 0.3, 1] as const

/**
 * The perfume page. The grid tile (layoutId tile-/photo-) grows into the big tile here;
 * the photo then hands over to the 3D bottle. A full-viewport native <dialog> gives focus
 * containment and Esc; the exit plays before it closes so the tile can fly back.
 */
export default function DetailDialog({
  id,
  shelf,
  folders,
  memberOf,
  onClose,
  onOpen,
  onEditPurchase,
  onSettings,
  folder,
  folderName,
  onHome,
}: {
  id: string
  /** your record of this bottle; present while it sits in at least one of your folders */
  shelf?: ShelfItem
  /** the folders you made, and which of them hold this bottle */
  folders: Folder[]
  memberOf: Set<string>
  onClose: () => void
  onOpen: (id: string) => void
  onEditPurchase: (id: string) => void
  onSettings: () => void
  /** the folder the page was opened from, for the path */
  folder: FolderId | null
  folderName: string
  onHome: () => void
}) {
  const reduce = useReducedMotion() ?? false
  const p = byId.get(id)!
  const [paused, setPaused] = useState(false)
  const still = reduce || paused
  const [fill, setFill] = useState(shelf?.fillPct ?? 100)
  const [ready3d, setReady3d] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const model = hasModel(id)
  useEffect(() => setFill(shelf?.fillPct ?? 100), [shelf?.fillPct, id])

  // with a real model, hand the photo over to the canvas once the tile has finished growing;
  // without one the real photo stays: a stand-in bottle would not be this bottle
  useEffect(() => {
    setReady3d(false)
    if (!model) return
    const t = setTimeout(() => setReady3d(true), reduce ? 0 : 800)
    return () => clearTimeout(t)
  }, [id, reduce, model])

  // 2D: the photo leans toward the pointer
  const rx = useSpring(0, { stiffness: 150, damping: 20 })
  const ry = useSpring(0, { stiffness: 150, damping: 20 })
  const onTilt = (e: React.PointerEvent<HTMLElement>) => {
    if (model || reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 12)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10)
  }

  // open as a modal the moment the element exists, so layout animations measure a visible box
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  // we unmount instead of calling close(), so return focus to the opener ourselves
  const opener = useRef<HTMLElement | null>(null)
  // if the opener went away (opened from a link inside another perfume page), fall back to this perfume's tile
  const tileLabel = `Open ${p.name} by ${p.house}`
  useEffect(
    () => () => {
      const el = opener.current?.isConnected ? opener.current : document.querySelector<HTMLElement>(`button[aria-label="${tileLabel}"]`)
      el?.focus({ preventScroll: true })
    },
    [tileLabel],
  )
  const dialogRef = useCallback((d: HTMLDialogElement | null) => {
    if (!d || d.open) return
    opener.current = document.activeElement as HTMLElement | null
    d.showModal()
    // focus the page itself, not its first link, so no ring appears around "wiff" on open
    d.focus({ preventScroll: true })
    d.addEventListener('cancel', (e) => {
      e.preventDefault() // let the exit animation run, then unmount
      closeRef.current()
    })
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const woreToday = shelf?.wears.includes(today)

  const fade = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.25, ease } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
  }

  return (
    <dialog ref={dialogRef} tabIndex={-1} aria-labelledby="detail-title" className="no-ring page fixed inset-0 m-0 h-dvh w-screen overflow-y-auto bg-transparent p-0">
      <motion.div className="fixed inset-0 bg-paper" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} aria-hidden />

      {/* on wide screens the page is one screen tall: bottle | words | receipt, each column scrolling on its own */}
      <div
        className="relative mx-auto flex w-full max-w-[1280px] flex-col px-5 pb-24 sm:px-8 lg:h-dvh lg:max-w-[calc(var(--tile-w)+4rem+480px+4rem)] lg:pb-8"
        // the page is exactly as wide as bottle + receipt, centred, so the path lines up with the tile
        style={{ ['--tile-w' as string]: shelf ? 'max(220px, calc((100dvh - 36rem) * 0.8))' : 'max(220px, calc((100dvh - 22rem) * 0.8))' }}
      >
        {/* the same path as a folder page, one level deeper; it replaces a close button */}
        <motion.nav {...fade} aria-label="Path" className="shrink-0 pb-8 pt-20 sm:pt-28 lg:pb-10">
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[20px] leading-tight">
            <li>
              <Crumb onClick={onHome} label="Back to wiff" icon={<WiffIcon />} first>
                wiff
              </Crumb>
            </li>
            {folder && (
              <>
                <li aria-hidden>
                  <PathSep />
                </li>
                <li>
                  <Crumb onClick={onClose} label={`Back to ${folderName}`} icon={<span className="block w-8"><Glyph id={folder} /></span>}>
                    {folderName}
                  </Crumb>
                </li>
              </>
            )}
            {/* on phones the big name sits right below, so the path stops at the folder */}
            <li aria-hidden className="hidden sm:block">
              <PathSep />
            </li>
            <li aria-current="page" className="hidden h-11 min-w-0 items-center gap-2.5 px-2 text-ink sm:flex">
              <span className="photo-chip shrink-0">
                <img src={p.photo} alt="" className="photo-blend block size-8 object-contain" />
              </span>
              <span className="truncate">{p.name}</span>
            </li>
          </ol>
        </motion.nav>

        {/* bottle and receipt side by side; the tile is sized so the first controls show under it */}
        <div className="grid gap-x-16 gap-y-12 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,var(--tile-w))_480px]">
          {/* ───────── the tile ───────── */}
          <div className="fade-col lg:min-h-0 lg:overflow-y-auto lg:pb-12">
          <motion.div
            layoutId={`tile-${id}`}
            transition={{ duration: 0.7, ease }}
            onPointerMove={onTilt}
            onPointerLeave={() => {
              rx.set(0)
              ry.set(0)
            }}
            className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-tile lg:max-w-[var(--tile-w)]"
          >
            <motion.img
              layoutId={`photo-${id}`}
              transition={{ duration: 0.7, ease }}
              src={p.photo}
              alt=""
              animate={{ opacity: ready3d ? 0 : 1 }}
              exit={{ opacity: 1, transition: { duration: 0.15 } }}
              style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
              className="photo-blend absolute inset-0 m-auto size-[72%] object-contain"
            />
            {ready3d && (
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
                <Suspense fallback={null}>
                  <Bottle3D slug={p.id} still={still} />
                </Suspense>
              </motion.div>
            )}
            {model && !reduce && (
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? 'Play bottle motion' : 'Pause bottle motion'}
                className="absolute bottom-4 left-4 grid size-10 place-items-center rounded-full text-on-tile/60 transition-colors hover:bg-white/70 hover:text-on-tile"
              >
                {paused ? <PlayIcon width={16} height={16} /> : <PauseIcon width={16} height={16} />}
              </button>
            )}
          </motion.div>
          {/* your bottle: the controls sit under the tile (name, house and year are printed on the receipt) */}
          {shelf && (
            <motion.div {...fade} className="mt-8 flex flex-col gap-6 lg:max-w-[var(--tile-w)]">
                <div className="flex items-center justify-between gap-4">
                  <button type="button" onClick={() => toggleWearToday(id)} aria-pressed={!!woreToday} className="link">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={String(woreToday)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="inline-flex items-center gap-1.5">
                        {woreToday && <CheckIcon width={14} height={14} />}
                        {woreToday ? 'Wearing it today' : 'Wore it today'}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                  <Dots value={shelf.rating ?? 0} onChange={(r) => updateShelf(id, { rating: r })} />
                </div>

                <label className="grid grid-cols-[88px_1fr] items-center gap-3 text-muted">
                  <span>{fill}% left</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={fill}
                    onChange={(e) => setFill(+e.target.value)}
                    onPointerUp={() => updateShelf(id, { fillPct: fill })}
                    onKeyUp={() => updateShelf(id, { fillPct: fill })}
                    className="range w-full"
                    style={{ ['--val' as string]: `${fill}%` }}
                  />
                </label>

                <textarea
                  key={id}
                  defaultValue={shelf.impressions ?? ''}
                  onBlur={(e) => updateShelf(id, { impressions: e.target.value || undefined })}
                  placeholder="What it smells like to you…"
                  aria-label="Your impressions"
                  rows={2}
                  className="resize-none border-b border-ink/15 bg-transparent pb-2 outline-none transition-colors placeholder:text-muted focus:border-ink"
                />

                <div>
                  <button type="button" onClick={() => onEditPurchase(id)} className="link-quiet">
                    Purchase details
                  </button>
                </div>
            </motion.div>
          )}
          <div className="mt-3 lg:max-w-[var(--tile-w)]">
            <Kin
              perfume={p}
              note={note}
              onClear={() => setNote(null)}
              onOpen={onOpen}
              trailing={<FolderMenu folders={folders} memberOf={memberOf} onToggle={(fid) => togglePlacement(id, fid)} onSettings={onSettings} />}
            />
          </div>
          </div>

          {/* ───────── the receipt: prints in view and scrolls inside its own column ───────── */}
          <motion.div {...fade} className="fade-col lg:min-h-0 lg:overflow-y-auto lg:pb-12">
            <Receipt perfume={p} shelf={shelf} note={note} onNote={setNote} />
          </motion.div>
        </div>
      </div>
    </dialog>
  )
}

function Dots({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex" role="group" aria-label="Your rating" onPointerLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`Rate ${n} of 5`}
          aria-pressed={value >= n}
          onPointerEnter={() => setHover(n)}
          onClick={() => onChange(n === value ? 0 : n)}
          className="grid size-6 place-items-center"
        >
          <motion.span
            animate={{ scale: (hover || value) >= n ? 1 : 0.7 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            className={`size-2 rounded-full transition-colors ${(hover || value) >= n ? 'bg-ink' : 'bg-ink/15'}`}
          />
        </button>
      ))}
    </div>
  )
}
