import { useEffect, useRef, useState } from 'react'
import { JOURNAL_KEY, setSetting, type Journal } from '../lib/db'
import FolderPage from './FolderPage'

const ago = (iso: string) => {
  const s = (Date.now() - Date.parse(iso)) / 1000
  if (s < 45) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  return `on ${new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`
}

/** notes.md: your own plain-text journal, saved in this browser as you type */
export default function NotesView({ journal, onBack }: { journal: Journal | null; onBack: () => void }) {
  const [at, setAt] = useState(journal?.at ?? '')
  const pending = useRef<string | null>(null)
  const timer = useRef(0)
  const [, tick] = useState(0)

  const flush = () => {
    clearTimeout(timer.current)
    if (pending.current === null) return
    const next: Journal = { text: pending.current, at: new Date().toISOString() }
    pending.current = null
    setAt(next.at)
    setSetting(JOURNAL_KEY, next)
  }
  const flushRef = useRef(flush)
  flushRef.current = flush
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30_000)
    return () => {
      clearInterval(t)
      flushRef.current() // leaving mid-sentence still saves
    }
  }, [])

  return (
    <FolderPage id="notes" title="notes.md" meta={at ? `Edited ${ago(at)}` : 'Kept in this browser'} written={!!journal?.text} onBack={onBack}>
      <textarea
        defaultValue={journal?.text ?? ''}
        onChange={(e) => {
          pending.current = e.target.value
          clearTimeout(timer.current)
          timer.current = window.setTimeout(flush, 600)
        }}
        onBlur={flush}
        aria-label="notes.md"
        spellCheck
        placeholder={'# What I wore\n\nSauvage to the office. Someone asked what it was.'}
        className="block min-h-[55dvh] w-full max-w-[68ch] resize-none bg-transparent font-mono text-[14px] leading-[1.75] outline-none [field-sizing:content] placeholder:text-muted no-ring"
      />
    </FolderPage>
  )
}
