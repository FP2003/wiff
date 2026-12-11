import { DndContext, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Glyph, ease, iconMove, type FolderId } from './FolderPage'

export interface DesktopItem {
  id: FolderId
  title: string
  photos: string[]
  /** bottles inside; notes and settings have none */
  count?: number
}

/** the front page: a centred desktop of folders, after kazden.ca */
export default function Desktop({
  items,
  written,
  returnTo,
  onOpen,
  onReorder,
}: {
  items: DesktopItem[]
  written: boolean
  returnTo: FolderId | null
  onOpen: (f: FolderId) => void
  /** the shown icons in their new order */
  onReorder: (ids: FolderId[]) => void
}) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // touch: press-and-hold to lift, so ordinary swipes still scroll the page
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  )
  const onEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const ids = items.map((i) => i.id)
    onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
  }
  // the keyboard way to rearrange: Option/Alt + an arrow key moves the focused icon one place
  const [said, setSaid] = useState('')
  const move = (id: FolderId, by: number) => {
    const ids = items.map((i) => i.id)
    const from = ids.indexOf(id)
    const to = Math.max(0, Math.min(ids.length - 1, from + by))
    if (to === from) return
    onReorder(arrayMove(ids, from, to))
    setSaid(`${items[from].title} moved to place ${to + 1} of ${ids.length}.`)
  }
  return (
    <div className="grid min-h-dvh place-items-center px-5 py-20">
      <div className="flex flex-col items-center">
        <h1 className="sr-only">wiff</h1>
        <p id="desktop-move-hint" className="sr-only">
          To move this icon, press Option or Alt with an arrow key.
        </p>
        <p className="sr-only" role="status">
          {said}
        </p>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onEnd}>
        <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
        <ul className="flex max-w-[320px] flex-wrap justify-center gap-y-8 sm:max-w-[704px] lg:max-w-[880px]">
          {items.map((it, i) => (
            <Item
              key={it.id}
              id={it.id}
              title={it.title}
              index={i}
              photos={it.photos}
              count={it.count}
              written={written}
              returning={it.id === returnTo}
              onOpen={onOpen}
              onMove={move}
            />
          ))}
        </ul>
        </SortableContext>
        </DndContext>
      </div>
    </div>
  )
}

function Item({
  id,
  title,
  index,
  photos,
  count,
  written,
  returning,
  onOpen,
  onMove,
}: {
  id: FolderId
  title: string
  index: number
  photos: string[]
  count?: number
  written: boolean
  returning: boolean
  onOpen: (f: FolderId) => void
  onMove: (f: FolderId, by: number) => void
}) {
  const reduce = useReducedMotion()
  const [hot, setHot] = useState(false)
  const [picked, setPicked] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const timer = useRef(0)
  useEffect(() => {
    if (returning) ref.current?.focus({ preventScroll: true })
    return () => clearTimeout(timer.current)
  }, [returning])

  // Finder: the icon is selected first, then it opens
  const open = () => {
    if (reduce) return onOpen(id)
    setPicked(true)
    timer.current = window.setTimeout(() => onOpen(id), 170)
  }

  const items = count === undefined ? '' : count === 0 ? ', empty' : `, ${count} ${count === 1 ? 'item' : 'items'}`
  const enter = { duration: 0.6, delay: 0.08 + Math.min(index, 12) * 0.04, ease }

  // icons can be dragged to rearrange; on release they settle into the nearest grid slot
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const { onKeyDown: _kbd, ...pointer } = listeners ?? {}

  return (
    <li
      ref={setNodeRef}
      {...pointer}
      style={{ transform: CSS.Translate.toString(transform), transition, zIndex: isDragging ? 10 : undefined }}
      className={`flex touch-manipulation select-none justify-center ${isDragging ? 'cursor-grabbing' : ''}`}
    >
    <motion.div exit={{ opacity: 0, transition: { duration: 0.18 } }} className="flex justify-center">
      <button
        ref={ref}
        type="button"
        onClick={open}
        onKeyDown={(e) => {
          if (!e.altKey) return
          const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]
          if (!by) return
          e.preventDefault()
          onMove(id, by)
          // moving the node can drop focus in some browsers; keep it on the icon
          requestAnimationFrame(() => ref.current?.focus({ preventScroll: true }))
        }}
        aria-describedby="desktop-move-hint"
        onPointerEnter={() => setHot(true)}
        onPointerLeave={() => setHot(false)}
        onFocus={() => setHot(true)}
        onBlur={() => {
          setHot(false)
          setPicked(false)
        }}
        aria-label={`${title}${items}`}
        className="flex w-[160px] flex-col items-center gap-2.5 rounded-2xl py-2 sm:w-[176px]"
      >
        <span className={`block rounded-[16px] p-2 transition-colors duration-150 ${picked ? 'bg-ink/[0.07]' : ''}`}>
          <motion.span
            layoutId={`folder-${id}`}
            transition={iconMove}
            initial={returning ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1, transition: enter }}
            className="block w-28"
          >
            <Glyph id={id} photos={photos} hot={hot} empty={count === 0} written={written} />
          </motion.span>
        </span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: enter }}
          className={`max-w-full truncate rounded-[5px] px-1.5 transition-colors duration-150 ${picked ? 'bg-select text-white' : count === 0 ? 'text-muted' : ''}`}
        >
          {title}
        </motion.span>
      </button>
    </motion.div>
    </li>
  )
}
