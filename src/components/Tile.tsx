import { motion, useReducedMotion, useSpring } from 'motion/react'
import type { ReactNode } from 'react'
import type { Perfume } from '../data/types'

const ease = [0.16, 1, 0.3, 1] as const

/**
 * A bottle on a soft grey tile. The tile background and the photo carry layoutIds so
 * opening a perfume grows this exact tile into the perfume page.
 */
export default function Tile({
  perfume: p,
  onOpen,
  meta,
  below,
  size = 'md',
  index = 0,
  dim,
  buttonProps,
}: {
  buttonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>
  perfume: Perfume
  onOpen: () => void
  meta?: ReactNode
  below?: ReactNode
  size?: 'md' | 'sm'
  index?: number
  dim?: boolean
}) {
  const reduce = useReducedMotion()
  const rx = useSpring(0, { stiffness: 180, damping: 20 })
  const ry = useSpring(0, { stiffness: 180, damping: 20 })

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 10)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8)
  }
  const reset = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: dim ? 0.35 : 1, y: 0 }}
      transition={{ duration: 0.7, delay: Math.min(index, 9) * 0.04, ease }}
      className="group"
    >
      <button
        type="button"
        {...buttonProps}
        onClick={onOpen}
        onPointerMove={onMove}
        onPointerLeave={reset}
        aria-label={`Open ${p.name} by ${p.house}`}
        className="relative block w-full rounded-[28px] text-left"
        style={{ perspective: 900 }}
      >
        <motion.div
          layoutId={`tile-${p.id}`}
          className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-tile transition-colors duration-500 group-hover:bg-tile-hover"
          transition={{ duration: 0.7, ease }}
        >
          <motion.img
            layoutId={`photo-${p.id}`}
            transition={{ duration: 0.7, ease }}
            src={p.photo}
            alt=""
            draggable={false}
            loading="lazy"
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
            className={`photo-blend absolute inset-0 m-auto object-contain transition-[translate,scale] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.04] ${
              size === 'sm' ? 'size-[78%]' : 'size-[72%]'
            }`}
          />
        </motion.div>
      </button>
      <div className="mt-3 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="truncate">{p.name}</p>
          <p className="truncate text-muted">{meta ?? p.house}</p>
        </div>
      </div>
      {below}
    </motion.div>
  )
}
