import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Perfume, ShelfItem } from '../data/types'

/**
 * A thermal till slip. Everything sits on a fixed grid of W characters, as a real
 * receipt printer's does, so rules, leaders and bars all end on the same column.
 * Hierarchy comes from the printer's own modes: double size for the name and the
 * total, inverse for section heads, and a fainter print for secondary lines.
 */
const WIDE = 54 // characters per receipt line on a wide slip (CSS mirrors the live count as --cols)
const NARROW = 36
/** the smallest the type may print, in px; narrower paper gets fewer columns instead of smaller type */
const MIN_FS = 11

/** how many columns fit this paper at MIN_FS or larger (IBM Plex Mono is 0.6em wide; 36px is the paper's margins) */
function useCols() {
  const ref = useRef<HTMLDivElement>(null)
  const [cols, setCols] = useState(WIDE)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setCols(Math.max(NARROW, Math.min(WIDE, Math.floor((el.clientWidth - 36) / (MIN_FS * 0.6)))))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, cols] as const
}

/** a bar exactly `len` characters wide: solid print for the value, a dot screen for the rest */
const Bar = ({ v, len }: { v: number; len: number }) => (
  <span className="rbar" style={{ ['--len' as string]: len, ['--v' as string]: Math.max(0, Math.min(100, v)) / 100 }} aria-hidden />
)
/** five drawn dots, each one character wide, so they hold the grid (the mono font has no ●) */
const Dots = ({ v }: { v: number }) => (
  <span aria-label={`${v} of 5`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} className={`rdot ${i <= v ? 'on' : ''}`} />
    ))}
  </span>
)
/** label ....... ●●●○○ */
const leadDots = (l: string, v: number, w: number) => (
  <>
    {lead(l, '     ', w).slice(0, -5)}
    <Dots v={v} />
  </>
)
/** label ......... value, exactly `w` characters wide */
const lead = (l: string, r: string, w: number) => {
  const room = w - r.length - 2
  const left = l.length > room ? l.slice(0, room - 1) + '…' : l
  return left + ' ' + '.'.repeat(Math.max(0, w - left.length - r.length - 2)) + ' ' + r
}
const money = (n: number) => '£' + n.toFixed(2)
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()

function hash(s: string) {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

type Line = { key: string; node: ReactNode; className?: string }

const TIERS = ['TOP', 'HEART', 'BASE'] as const

export default function Receipt({
  perfume: p,
  shelf,
  note,
  onNote,
}: {
  perfume: Perfume
  shelf?: ShelfItem
  /** the note picked on this receipt; the perfume page shows the other bottles that have it */
  note: string | null
  onNote: (n: string | null) => void
}) {
  const reduce = useReducedMotion()
  const [printing, setPrinting] = useState(!reduce)
  const [paperRef, W] = useCols()

  // reprint whenever another perfume is opened
  useEffect(() => {
    setPrinting(!reduce)
  }, [p.id, reduce])

  const lines = useMemo<Line[]>(() => {
    const L: Line[] = []
    const push = (key: string, node: ReactNode, className?: string) => L.push({ key, node, className })
    const gap = (k: string) => push(k, ' ', 'h-[0.85em]')
    const rule = (k: string, ch = '-') => push(k, ch.repeat(W), 'faint')
    const center = (k: string, t: ReactNode, cls = '') => push(k, <span className="block text-center">{t}</span>, cls)
    const head = (k: string, t: string, right?: string) =>
      push(
        k,
        <span className="flex justify-between">
          <span className="inverse">{` ${t} `}</span>
          {right && <span className="faint">{right}</span>}
        </span>,
      )


    // ── the item: the page's only title is printed here
    center('house', p.house.toUpperCase())
    push('name', (
      <h1 id="detail-title" className="text-center text-[2em] font-medium leading-[1.15] text-balance whitespace-normal">
        {p.name.toUpperCase()}
      </h1>
    ), 'py-[0.2em]')
    center('conc', [p.concentration.toUpperCase(), p.year].filter(Boolean).join(' · '), 'faint')
    rule('r0', '=')
    if (p.perfumers?.length) push('nose', 'NOSE  ' + p.perfumers.join(', ').toUpperCase())
    if (p.longevity) push('lon', leadDots('LONGEVITY', p.longevity, W))
    if (p.projection) push('pro', leadDots('PROJECTION', p.projection, W))
    rule('r1')

    // ── notes, numbered, two to a row
    let item = 0
    const noteBtn = (n: string) => {
      item++
      const picked = note === n
      return (
        <button
          key={n}
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNote(picked ? null : n)
          }}
          className={`note-item ${picked ? 'is-picked' : ''}`}
          aria-label={`${n}: show other perfumes with this note`}
          aria-pressed={picked}
        >
          <span className="faint">{String(item).padStart(2, '0')}</span>
          <span className="note-name">{n.toLowerCase()}</span>
        </button>
      )
    }
    TIERS.forEach((label, ti) => {
      const notes = p.notes[label.toLowerCase() as 'top' | 'heart' | 'base']
      if (!notes.length) return
      if (ti) gap(`g-${label}`)
      head(`t-${label}`, p.flatNotes ? 'NOTES' : label)
      for (let i = 0; i < notes.length; i += 2)
        push(`n-${label}-${i}`, <span className="grid grid-cols-2 gap-x-[2ch]">{notes.slice(i, i + 2).map(noteBtn)}</span>)
    })
    rule('r2')

    // ── accords: name, bar, strength, on fixed columns
    head('acc-h', 'ACCORDS', 'EST.')
    p.accords.forEach((a) => {
      const name = a.name.toUpperCase()
      push(`acc-${a.name}`, <>{name.length > 14 ? name.slice(0, 13) + '…' : name.padEnd(14)}<Bar v={a.strength} len={W - 19} />{String(a.strength).padStart(5)}</>)
    })
    gap('g-sea')

    // ── when to wear
    // a perfume added from Fragella can be missing some of these: those lines are left off
    const S = p.seasons
    const wear = ([['SPRING', S.spring], ['SUMMER', S.summer], ['AUTUMN', S.autumn], ['WINTER', S.winter], ['DAY', S.day], ['NIGHT', S.night]] as [string, number | undefined][]).filter(
      (x): x is [string, number] => x[1] != null,
    )
    if (wear.length) head('sea-h', 'WEAR IT')
    wear.forEach(([k, v]) => {
      push(`sea-${k}`, <>{k.padEnd(9)}<Bar v={v} len={W - 14} />{String(v).padStart(5)}</>)
    })

    // ── your bottle, as till line items
    if (shelf) {
      rule('r5', '=')
      head('mine', 'YOUR BOTTLE')
      if (shelf.sizeMl) push('size', lead('SIZE', `${shelf.sizeMl} ML`, W))
      if (shelf.fillPct != null) push('fill', lead('LEFT', `${shelf.fillPct}%`, W))
      if (shelf.purchaseDate) push('date', lead('BOUGHT', fmtDate(shelf.purchaseDate), W))
      if (shelf.purchasedFrom) push('from', lead('FROM', shelf.purchasedFrom.toUpperCase().slice(0, 30), W))
      push('worn', lead('TIMES WORN', `${shelf.wears.length}×`, W))
      if (shelf.rating) push('rate', leadDots('RATING', shelf.rating, W))
      if (shelf.pricePaid != null) {
        rule('r6')
        push('paid', lead('PAID', money(shelf.pricePaid), W))
        if (shelf.wears.length) {
          push('cpw-l', 'PER WEAR', 'faint')
          push('cpw', <span className="block text-right">{money(shelf.pricePaid / shelf.wears.length)}</span>, 'dbl')
        }
      }
      if (shelf.impressions) {
        rule('r7')
        push('imp', <span className="block whitespace-pre-wrap">“{shelf.impressions}”</span>)
      }
    }

    return L
  }, [p, shelf, note, onNote, W])

  const lineMs = 55
  const feedMs = lines.length * lineMs + 400

  return (
    <div className="relative max-w-[480px]">
      {/* printer mouth: a slim slot the paper feeds out of */}
      <div className="relative z-10 h-1.5 rounded-full bg-ink" />
      <div className="receipt-frame relative -mt-0.5 overflow-hidden px-2.5 pt-0.5">
        <div
          className="receipt-feed"
          data-printing={printing}
          style={{ ['--feed-ms' as string]: `${feedMs}ms`, ['--feed-steps' as string]: Math.max(8, Math.round(lines.length * 1.5)), ['--line-ms' as string]: `${lineMs}ms` }}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setPrinting(false)
          }}
        >
          <div ref={paperRef} className="receipt" style={{ ['--cols' as string]: W }}>
            <div className="receipt-body">
              {lines.map((l, i) => (
                <div
                  key={l.key}
                  className={`rline ${l.className ?? ''}`}
                  // the print head heats unevenly, so each line comes out a shade lighter or darker
                  style={{ ['--i' as string]: i, ['--heat' as string]: 0.92 + (hash(p.id + l.key) % 9) / 100 } as CSSProperties}
                >
                  {l.node}
                </div>
              ))}
            </div>
          </div>
        </div>
        {printing && (
          <button
            type="button"
            onClick={() => setPrinting(false)}
            className="absolute right-3 top-2.5 px-2 py-1.5 font-mono text-[12px] text-(--receipt-ink)/75 underline underline-offset-3 transition-colors hover:text-(--receipt-ink)"
          >
            skip
          </button>
        )}
      </div>
    </div>
  )
}
