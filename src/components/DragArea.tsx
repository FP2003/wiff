import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useDndContext,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
  type Modifier,
} from '@dnd-kit/core'
import { CSS, getEventCoordinates } from '@dnd-kit/utilities'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { byId } from '../data/catalog'
import type { Folder as FolderT } from '../data/types'
import { moveTo, placeIn } from '../lib/db'
import { Folder } from './DesktopIcons'

/*
 * Finder-style moving: pick a bottle up anywhere and a small dock of your folders rises from the bottom;
 * drop it on one and it shrinks into that folder.
 * Draggable ids are `<kind>:<slug>` with kind cat (from a catalogue folder) or in (from one of your folders);
 * dock targets are `dock:<folderId>`. From a catalogue folder a drop adds; from one of your folders it moves.
 */

type Kind = 'cat' | 'in'
export const split = (id: string | number) => {
  const s = String(id)
  const i = s.indexOf(':')
  return { kind: s.slice(0, i) as Kind | 'dock', slug: s.slice(i + 1) }
}

const collision: CollisionDetection = (args) => pointerWithin(args).filter((h) => String(h.id).startsWith('dock:'))

/** keep the small dragged thumbnail centred under the pointer, whatever size the source was */
const snapCenter: Modifier = ({ activatorEvent, draggingNodeRect, transform }) => {
  const c = activatorEvent && getEventCoordinates(activatorEvent)
  if (!c || !draggingNodeRect) return transform
  return {
    ...transform,
    x: transform.x + c.x - draggingNodeRect.left - draggingNodeRect.width / 2,
    y: transform.y + c.y - draggingNodeRect.top - draggingNodeRect.height / 2,
  }
}

export default function DragArea({
  folders,
  from,
  children,
}: {
  /** where a bottle can be dropped: every folder of yours except the one being viewed */
  folders: FolderT[]
  /** the folder being viewed, when it is one of yours */
  from?: string
  children: ReactNode
}) {
  const [active, setActive] = useState<{ kind: Kind; slug: string } | null>(null)
  const [dock, setDock] = useState(false)
  const [gulp, setGulp] = useState<{ to: string; n: number } | null>(null)
  const landing = useRef<string | null>(null)
  const hide = useRef(0)
  useEffect(() => () => clearTimeout(hide.current), [])

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // touch: press-and-hold to lift, so ordinary swipes still scroll the page
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  )

  const onStart = (e: DragStartEvent) => {
    clearTimeout(hide.current)
    landing.current = null
    setActive(split(e.active.id) as { kind: Kind; slug: string })
    setDock(true)
  }
  const settle = (ms: number) => {
    setActive(null)
    hide.current = window.setTimeout(() => setDock(false), ms)
  }

  const onEnd = async ({ active: a, over }: DragEndEvent) => {
    const kind = split(a.id)
    const to = over ? String(over.id) : ''
    if (!over || !to.startsWith('dock:')) return settle(0)
    landing.current = to
    setGulp({ to, n: Date.now() })
    settle(700)
    const target = split(to).slug
    if (kind.kind === 'in' && from) await moveTo(kind.slug, from, target)
    else await placeIn(kind.slug, target)
  }

  // dropped on a folder: fly into it and shrink away; otherwise glide home
  const dropAnimation: DropAnimation = {
    duration: 480,
    easing: 'cubic-bezier(.16,1,.3,1)',
    keyframes: ({ transform, dragOverlay, droppableContainers }) => {
      const from = CSS.Transform.toString(transform.initial)
      const d = landing.current ? droppableContainers.get(landing.current)?.node.current?.getBoundingClientRect() : undefined
      if (!d) return [{ transform: from }, { transform: CSS.Transform.toString(transform.final) }]
      const o = dragOverlay.rect
      const x = transform.initial.x + d.left + d.width / 2 - (o.left + o.width / 2)
      const y = transform.initial.y + d.top + d.height / 2 - (o.top + o.height / 2)
      return [
        { transform: from, opacity: 1 },
        { transform: `translate3d(${x}px, ${y}px, 0) scale(0.15)`, opacity: 0 },
      ]
    },
  }

  const nameOf = (id: string | number) => byId.get(split(id).slug)?.name
  const nameOfFolder = (id: string) => folders.find((f) => f.id === id)?.name ?? 'folder'
  const announcements = {
    onDragStart: ({ active }: { active: { id: string | number } }) => `Picked up ${nameOf(active.id)}.`,
    onDragOver: ({ over }: { over: { id: string | number } | null }) => {
      if (!over) return 'Not over a folder.'
      const o = split(over.id)
      return `Over the ${nameOfFolder(o.slug)} folder.`
    },
    onDragEnd: ({ active, over }: { active: { id: string | number }; over: { id: string | number } | null }) =>
      over ? `Dropped ${nameOf(active.id)}.` : 'Drop cancelled.',
    onDragCancel: () => 'Drop cancelled.',
  }

  const p = active ? byId.get(active.slug) : undefined

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collision}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      // the dock is fixed to the viewport; scrolling under it mid-drag would misplace its hit areas
      autoScroll={false}
      onDragStart={onStart}
      onDragEnd={onEnd}
      onDragCancel={() => settle(0)}
      accessibility={{ announcements }}
    >
      {children}

      {/* hit areas never move, so dnd-kit measures them where the dock ends up; the visible dock animates on top */}
      <DockRow folders={folders} hit />
      <AnimatePresence>
        {dock && (
          <motion.div
            initial={{ y: 110, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 110, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="pointer-events-none fixed inset-x-0 bottom-6 z-40"
          >
            <DockRow folders={folders} gulp={gulp} />
          </motion.div>
        )}
      </AnimatePresence>

      <DragOverlay dropAnimation={dropAnimation} modifiers={[snapCenter]}>
        {p && (
          <div className="grid size-full place-items-center">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="grid size-28 cursor-grabbing place-items-center rounded-[22px] bg-tile shadow-[0_24px_40px_-18px_rgb(17_17_17/0.4)]"
            >
              <img src={p.photo} alt="" className="photo-blend size-[80%] object-contain" />
            </motion.div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

function DockRow({
  folders,
  hit = false,
  gulp,
}: {
  folders: FolderT[]
  hit?: boolean
  gulp?: { to: string; n: number } | null
}) {
  const row = (
    <div className="flex max-w-[min(94vw,760px)] flex-wrap justify-center gap-1 rounded-[26px] bg-surface/80 p-2.5 shadow-[0_22px_44px_-18px_rgb(17_17_17/0.4),0_0_0_0.5px_var(--color-line)] backdrop-blur-xl">
      {folders.length === 0 ? (
        <p className="px-4 py-3 text-muted">No folders of yours yet. Make one in settings.</p>
      ) : (
        folders.map((f) => (hit ? <DockHit key={f.id} folder={f} /> : <DockFolder key={f.id} folder={f} gulp={gulp?.to === `dock:${f.id}` ? gulp.n : 0} />))
      )}
    </div>
  )
  if (!hit) return <div className="flex justify-center">{row}</div>
  return (
    <div aria-hidden className="pointer-events-none invisible fixed inset-x-0 bottom-6 flex justify-center">
      {row}
    </div>
  )
}

function DockHit({ folder }: { folder: FolderT }) {
  const { setNodeRef } = useDroppable({ id: `dock:${folder.id}` })
  return (
    <div ref={setNodeRef} className="flex w-24 flex-col items-center gap-1 px-2 pt-1">
      <div className="aspect-[5/4] w-16" />
      <span className="max-w-full truncate px-1.5">{folder.name}</span>
    </div>
  )
}

function DockFolder({ folder, gulp }: { folder: FolderT; gulp: number }) {
  const isOver = useDndContext().over?.id === `dock:${folder.id}`
  return (
    <div className="flex w-24 flex-col items-center gap-1 px-2 pt-1">
      <motion.div key={gulp} initial={gulp ? { scale: 1.22 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }} className="w-16">
        <motion.div animate={{ scale: isOver ? 1.14 : 1, y: isOver ? -4 : 0 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }}>
          <Folder open={isOver} />
        </motion.div>
      </motion.div>
      <span className={`max-w-full truncate rounded-[5px] px-1.5 transition-colors ${isOver ? 'bg-select text-white' : ''}`}>{folder.name}</span>
    </div>
  )
}
