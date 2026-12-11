import { motion } from 'motion/react'
import { useId, type ReactNode } from 'react'

/*
 * Desktop icons, drawn here as inline SVG in the Big Sur Finder idiom.
 * The folder is two layers so things (bottle photos) can sit between its back and its front flap.
 */

/** 80×64 folder; `children` render between the back and the front flap; `open` tips the flap forward */
/** `empty` draws it the way kazden draws an unavailable folder: muted, with a no-entry mark pressed into the flap */
export function Folder({ children, open = false, empty = false }: { children?: ReactNode; open?: boolean; empty?: boolean }) {
  const g = useId()
  return (
    <div className="relative aspect-[5/4] w-full" style={{ perspective: 240 }}>
      <svg viewBox="0 0 80 64" className="absolute inset-0 size-full" aria-hidden>
        <path d="M3 9.5A4.5 4.5 0 0 1 7.5 5h19.2c1.2 0 2.3.5 3.2 1.3L34.2 10H72.5A4.5 4.5 0 0 1 77 14.5v41a4.5 4.5 0 0 1-4.5 4.5h-65A4.5 4.5 0 0 1 3 55.5z" fill={empty ? '#9fbcd6' : '#1677d2'} />
      </svg>
      {children}
      <motion.svg
        viewBox="0 0 80 64"
        className="absolute inset-0 size-full"
        aria-hidden
        style={{ transformOrigin: '50% 94%', zIndex: 3 }}
        animate={{ rotateX: open ? -28 : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      >
        <defs>
          <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={empty ? '#c3d9ec' : '#3cb0ff'} />
            <stop offset="1" stopColor={empty ? '#adc9e2' : '#0a8bf0'} />
          </linearGradient>
        </defs>
        <rect x="3" y="15" width="74" height="45" rx="4.5" fill={`url(#${g})`} />
        <path d="M7.5 15.6h65" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" strokeLinecap="round" />
        {empty && (
          <g stroke="#7f9fbd" strokeWidth="1.6" fill="none">
            <circle cx="40" cy="38.5" r="7" />
            <path d="M35.1 33.6l9.8 9.8" />
          </g>
        )}
      </motion.svg>
    </div>
  )
}

/** a plain document with a folded corner; a few grey lines stand in for text */
export function FileIcon({ written = false, live = false }: { written?: boolean; live?: boolean }) {
  const lines = written || live ? [26, 32, 38, 44, 50] : [26]
  return (
    <motion.svg
      viewBox="0 0 80 64"
      className="size-full overflow-visible"
      aria-hidden
      style={{ transformOrigin: '50% 100%' }}
      // when live the page lifts, leans and settles, as if picked up to be read
      animate={live ? { y: -4, rotate: [0, -7, 4, -3] } : { y: 0, rotate: 0 }}
      transition={live ? { y: { type: 'spring', stiffness: 300, damping: 18 }, rotate: { duration: 0.9, ease: 'easeOut' } } : { type: 'spring', stiffness: 300, damping: 22 }}
    >
      <g transform="translate(19 0)">
        <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0H30l12 12v49.5a2.5 2.5 0 0 1-2.5 2.5h-35A2.5 2.5 0 0 1 2 61.5z" fill="#fff" stroke="#111" strokeOpacity=".14" strokeWidth=".8" />
        <path d="M30 0v9.5a2.5 2.5 0 0 0 2.5 2.5H42" fill="#ececec" stroke="#111" strokeOpacity=".14" strokeWidth=".8" />
        <text x="8" y="19" fontSize="6" fontFamily="ui-monospace, monospace" fill="#0a84ff">md</text>
        {lines.map((y, i) => (
          <motion.path
            key={y}
            d={`M8 ${y}h${i % 2 ? 20 : 26}`}
            stroke="#111"
            strokeOpacity=".16"
            strokeWidth="1.4"
            strokeLinecap="round"
            // when live, the lines write themselves in, one after another
            initial={live ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, delay: live ? i * 0.12 : 0, ease: 'easeOut' }}
          />
        ))}
      </g>
    </motion.svg>
  )
}

function gearPath(cx: number, cy: number, rOut: number, rIn: number, teeth: number) {
  const n = teeth * 4
  const pts: string[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    const r = i % 4 < 2 ? rOut : rIn
    pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}
const gear = gearPath(40, 32, 19, 15.5, 12)

/** an app-style squircle with a gear, in the System Settings manner */
export function SettingsAppIcon({ live = false }: { live?: boolean }) {
  const g = useId()
  return (
    <svg viewBox="0 0 80 64" className="size-full" aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f2f4" />
          <stop offset="1" stopColor="#cfcfd5" />
        </linearGradient>
      </defs>
      <rect x="9" y="1" width="62" height="62" rx="15" fill={`url(#${g})`} stroke="#111" strokeOpacity=".1" strokeWidth=".8" />
      <path d={gear} fill="#636369" className="cog" data-spin={live} />
      <circle cx="40" cy="32" r="11.5" fill="#e4e4e8" className="cog" data-spin={live} />
      <circle cx="40" cy="32" r="5" fill="#636369" />
    </svg>
  )
}
