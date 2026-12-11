import { useId, useMemo, useRef, useState } from 'react'
import type { Perfume } from '../data/types'
import { SearchIcon } from './Icons'

type Suggestion = { key: string; kind: 'bottle' | 'note' | 'house' | 'accord'; text: string; sub: string; id?: string }

const kindLabel = { bottle: '', note: 'note', house: 'house', accord: 'accord' }

/** a search field that completes as you type: bottles open, notes / houses / accords fill the search */
export default function SearchBox({
  perfumes,
  value,
  onChange,
  onOpen,
  label,
}: {
  perfumes: Perfume[]
  value: string
  onChange: (v: string) => void
  onOpen: (id: string) => void
  label: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()

  // everything that can be suggested from what's in this folder
  const pool = useMemo(() => {
    const out: Suggestion[] = []
    const count = (pick: (p: Perfume) => string[]) => {
      const m = new Map<string, number>()
      for (const p of perfumes) for (const t of new Set(pick(p).map((x) => x.toLowerCase()))) m.set(t, (m.get(t) ?? 0) + 1)
      return m
    }
    for (const p of perfumes) out.push({ key: `b:${p.id}`, kind: 'bottle', text: p.name, sub: p.house, id: p.id })
    const houseName = new Map(perfumes.map((p) => [p.house.toLowerCase(), p.house]))
    for (const [t, n] of count((p) => [p.house])) out.push({ key: `h:${t}`, kind: 'house', text: houseName.get(t) ?? t, sub: `${n} ${n === 1 ? 'bottle' : 'bottles'}` })
    const notes = count((p) => [...p.notes.top, ...p.notes.heart, ...p.notes.base])
    for (const [t, n] of notes) out.push({ key: `n:${t}`, kind: 'note', text: t, sub: `${n} ${n === 1 ? 'bottle' : 'bottles'}` })
    // an accord with the same name as a note would just be a second row for the same search
    for (const [t, n] of count((p) => p.accords.map((a) => a.name)).entries()) if (!notes.has(t)) out.push({ key: `a:${t}`, kind: 'accord', text: t, sub: `${n} ${n === 1 ? 'bottle' : 'bottles'}` })
    return out
  }, [perfumes])

  const items = useMemo(() => {
    const s = value.trim().toLowerCase()
    if (s.length < 1) return []
    const score = (x: Suggestion) => {
      const t = x.text.toLowerCase()
      const hay = x.kind === 'bottle' ? `${t} ${x.sub.toLowerCase()}` : t
      if (t === s) return -1 // already typed in full: nothing to complete
      if (t.startsWith(s)) return 0
      if (t.split(/\s+/).some((w) => w.startsWith(s))) return 1
      return hay.includes(s) ? 2 : 9
    }
    const order = { bottle: 0, house: 1, note: 2, accord: 3 }
    return pool
      .map((x) => ({ x, s: score(x) }))
      .filter((r) => r.s >= 0 && r.s < 9)
      .sort((a, b) => a.s - b.s || order[a.x.kind] - order[b.x.kind] || a.x.text.localeCompare(b.x.text))
      .slice(0, 7)
      .map((r) => r.x)
  }, [pool, value])

  const show = open && items.length > 0
  const pick = (x: Suggestion) => {
    setOpen(false)
    setActive(-1)
    if (x.kind === 'bottle' && x.id) onOpen(x.id)
    else {
      onChange(x.text)
      input.current?.focus()
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return
      e.preventDefault()
      setOpen(true)
      const d = e.key === 'ArrowDown' ? 1 : -1
      setActive((a) => (a === -1 ? (d === 1 ? 0 : items.length - 1) : (a + d + items.length) % items.length))
    } else if (e.key === 'Enter' && show && active >= 0) {
      e.preventDefault()
      pick(items[active])
    } else if (e.key === 'Escape' && show) {
      // close the list first; the page's own Esc handling leaves a handled key alone
      e.preventDefault()
      e.stopPropagation()
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <label className="flex h-10 w-72 items-center gap-2 rounded-full bg-field/80 px-3 text-muted transition-[background-color,box-shadow] focus-within:bg-surface focus-within:shadow-[0_0_0_1px_var(--color-line)]">
        <SearchIcon width={16} height={16} />
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search a note or name"
          aria-label={label}
          className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted no-ring"
        />
      </label>
      {show && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          className="absolute right-0 top-full z-30 mt-2 w-80 max-w-[calc(100vw-40px)] rounded-2xl bg-surface p-1.5 shadow-[0_22px_44px_-18px_rgb(17_17_17/0.4),0_0_0_0.5px_var(--color-line)]"
        >
          {items.map((x, i) => (
            <li
              key={x.key}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown, so the pick lands before the field loses focus
              onMouseDown={(e) => {
                e.preventDefault()
                pick(x)
              }}
              onMouseMove={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 rounded-lg px-2.5 py-1.5 ${i === active ? 'bg-ink/[0.06]' : ''}`}
            >
              <span className="min-w-0 truncate text-ink">{x.text}</span>
              <span className="shrink-0 text-muted">
                {kindLabel[x.kind] ? `${kindLabel[x.kind]} · ${x.sub}` : x.sub}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
