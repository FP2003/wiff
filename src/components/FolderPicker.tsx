import { useEffect, useRef, useState } from 'react'
import type { Folder } from '../data/types'
import { CheckIcon } from './Icons'

/** toggles for the folders you made; a bottle can sit in several at once */
export default function FolderPicker({
  folders,
  memberOf,
  onToggle,
  onSettings,
  layout,
}: {
  folders: Folder[]
  memberOf: Set<string>
  onToggle: (folderId: string) => void
  onSettings: () => void
  layout: 'pills' | 'list'
}) {
  if (folders.length === 0)
    return (
      <p className="text-muted">
        No folders yet.{' '}
        <button type="button" onClick={onSettings} className="link">
          Make one in settings
        </button>
        .
      </p>
    )
  return (
    <ul className={layout === 'pills' ? 'flex flex-wrap gap-2' : 'flex flex-col'}>
      {folders.map((f) => {
        const on = memberOf.has(f.id)
        return (
          <li key={f.id} className="min-w-0">
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(f.id)}
              className={
                layout === 'pills'
                  ? `inline-flex h-8 max-w-full items-center gap-1.5 rounded-full px-3.5 transition-colors ${on ? 'bg-ink text-paper' : 'bg-field text-ink/70 hover:text-ink'}`
                  : 'flex h-9 w-full items-center gap-2 rounded-lg px-2 text-left hover:bg-ink/[0.06]'
              }
            >
              {layout === 'list' && <span className="grid size-4 place-items-center">{on && <CheckIcon width={14} height={14} />}</span>}
              {layout === 'pills' && (on ? <CheckIcon width={13} height={13} /> : <span aria-hidden className="text-ink/40">+</span>)}
              <span className="truncate">{f.name}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * An underlined "Add to a folder", at the right edge of the page's left column. Pressed, your folders appear to its left as plain text in the same voice,
 * a short vertical list (it scrolls and snaps when there are many). No card, no backdrop.
 */
export function FolderMenu({
  folders,
  memberOf,
  onToggle,
  onSettings,
}: {
  folders: Folder[]
  memberOf: Set<string>
  onToggle: (folderId: string) => void
  onSettings: () => void
}) {
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // close the list, not the page behind it
      e.preventDefault()
      e.stopPropagation()
      setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc, true)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc, true)
    }
  }, [open])
  const n = folders.filter((f) => memberOf.has(f.id)).length
  return (
    <div ref={wrap} className="flex flex-row-reverse items-start justify-start gap-x-5">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="link shrink-0">
        Add to a folder
      </button>
      {!open && n > 0 && <span className="text-muted">in {n}</span>}
      {open &&
        (folders.length === 0 ? (
          <p className="text-muted">
            No folders yet.{' '}
            <button type="button" onClick={onSettings} className="link">
              Make one in settings
            </button>
          </p>
        ) : (
          <ul
            className="folder-reel flex max-h-[calc(1.45em*4)] min-w-0 snap-y snap-mandatory flex-col overflow-y-auto text-right"
            style={{ animation: 'reel-in 0.35s var(--ease-out-expo)' }}
          >
            {folders.map((f) => {
              const on = memberOf.has(f.id)
              return (
                <li key={f.id} className="snap-start">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggle(f.id)}
                    className={`block max-w-full truncate text-right transition-colors ${on ? 'text-ink' : 'text-muted hover:text-ink'}`}
                  >
                    {on && <CheckIcon width={13} height={13} className="mr-1.5 inline -translate-y-px" />}
                    {f.name}
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
    </div>
  )
}
