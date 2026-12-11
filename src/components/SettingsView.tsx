import { useEffect, useState } from 'react'
import { byId, catalog, seedCount } from '../data/catalog'
import type { Folder } from '../data/types'
import { FragellaError, getKey, idFor, search, setKey, toPerfume, usage, type FgFragrance, type Usage } from '../lib/fragella'
import { addPerfume, BUILTIN_FOLDERS, createFolder, deleteFolder, exportAll, HIDE_EMPTY_KEY, importAll, nameProblem, renameFolder, resetAll, seedDemo, setSetting, toggleHidden } from '../lib/db'
import FolderPage from './FolderPage'
import { useTheme, type Theme } from '../lib/theme'

/** settings: label/value pairs, like a contact block */
export default function SettingsView({
  folders,
  counts,
  hidden,
  hideEmpty,
  onOpenFolder,
  onOpenPerfume,
  lookFor,
  onBack,
}: {
  /** the folders you made */
  folders: Folder[]
  counts: Map<string, number>
  hidden: Set<string>
  hideEmpty: boolean
  onOpenFolder: (id: string) => void
  onOpenPerfume: (id: string) => void
  /** a search the catalogue found nothing for */
  lookFor: string
  onBack: () => void
}) {
  const [confirmReset, setConfirmReset] = useState(false)
  const [theme, setTheme] = useTheme()
  const [msg, setMsg] = useState('')

  const download = async () => {
    const blob = new Blob([JSON.stringify(await exportAll(), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `wiff-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <FolderPage id="settings" title="settings" onBack={onBack}>
      <div className="grid max-w-[980px] gap-x-24 gap-y-12 lg:grid-cols-2">
      <dl className="flex min-w-0 flex-col gap-12">
        <div>
          <dt className="text-[17px] font-semibold">Folders</dt>
          <dd className="text-muted">
            men, women and unisex hold every fragrance. Make your own folders and drop bottles into them: they show on the home page.
          </dd>
          <dd className="mt-5 flex flex-col gap-5">
            <Switch label="Hide empty folders" on={hideEmpty} onChange={(v) => setSetting(HIDE_EMPTY_KEY, v)}>
              Hide empty folders
            </Switch>
            <NewFolder />
            <ul className="flex flex-col">
              {BUILTIN_FOLDERS.map((id) => (
                <FolderRow key={id} id={id} count={counts.get(id) ?? 0} shown={!hidden.has(id)} onOpen={onOpenFolder}>
                  <span>{id}</span>
                </FolderRow>
              ))}
              {folders.map((f) => (
                <FolderRow key={f.id} id={f.id} count={counts.get(f.id) ?? 0} shown={!hidden.has(f.id)} onOpen={onOpenFolder} remove={() => deleteFolder(f.id)} name={f.name}>
                  <RenameField folder={f} />
                </FolderRow>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <dl className="flex min-w-0 flex-col gap-12">
        <div>
          <dt className="text-[17px] font-semibold">Add from Fragella</dt>
          <FragellaSearch initial={lookFor} onOpen={onOpenPerfume} />
        </div>

        <div>
          <dt className="text-[17px] font-semibold">Appearance</dt>
          <dd className="text-muted">Automatic follows your device's light or dark setting.</dd>
          <dd className="mt-3 flex gap-5" role="group" aria-label="Appearance">
            {(
              [
                ['auto', 'Automatic'],
                ['light', 'Light'],
                ['dark', 'Dark'],
              ] as [Theme, string][]
            ).map(([t, label]) => (
              <button key={t} type="button" onClick={() => setTheme(t)} aria-pressed={theme === t} className={`link-quiet ${theme === t ? 'link' : ''}`}>
                {label}
              </button>
            ))}
          </dd>
        </div>

        <div>
          <dt className="text-[17px] font-semibold">Your data</dt>
          <dd className="flex flex-col items-start gap-1.5 text-muted">
            <button type="button" onClick={download} className="link-quiet">
              Export a backup
            </button>
            <label className="link-quiet cursor-pointer focus-within:text-ink">
              Import a backup
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  try {
                    await importAll(JSON.parse(await file.text()))
                    setMsg('Backup restored.')
                  } catch (err) {
                    setMsg(`That file couldn’t be read: ${(err as Error).message || 'unknown format'}.`)
                  }
                }}
              />
            </label>
            <button
              type="button"
              onClick={async () => {
                await seedDemo()
                setMsg('Two sample folders were added.')
              }}
              className="link-quiet"
            >
              Load a sample collection
            </button>
            {!confirmReset ? (
              <button type="button" onClick={() => setConfirmReset(true)} className="link-quiet">
                Clear everything
              </button>
            ) : (
              <span>
                Sure?{' '}
                <button
                  type="button"
                  onClick={async () => {
                    await resetAll()
                    setConfirmReset(false)
                    setMsg('Folders, bottle records and notes cleared.')
                  }}
                  className="link text-ink"
                >
                  Yes, clear it
                </button>{' '}
                ·{' '}
                <button type="button" onClick={() => setConfirmReset(false)} className="link-quiet" autoFocus>
                  Keep it
                </button>
              </span>
            )}
          </dd>
          <p className="mt-3 text-ink empty:mt-0" role="status">
            {msg}
          </p>
        </div>

        <div>
          <dt className="text-[17px] font-semibold">About the note pyramids</dt>
          <dd className="text-muted">
            {seedCount} fragrances came with wiff. Their note pyramids were checked against brand and retailer pages; accords, seasons and wear ratings are estimates.
            {catalog.length > seedCount &&
              ` ${catalog.length - seedCount} more were added from Fragella and are shown as Fragella lists them. Fragella predicts some missing notes and accords.`}
          </dd>
        </div>
      </dl>
      </div>
    </FolderPage>
  )
}

const field = 'no-ring rounded-none min-w-0 flex-1 border-b border-ink/15 bg-transparent pb-1 text-ink outline-none transition-colors placeholder:text-muted focus:border-ink'

function NewFolder() {
  const [name, setName] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        const p = await nameProblem(name)
        setProblem(p)
        if (p) return
        await createFolder(name)
        setName('')
      }}
    >
      <div className="flex items-end gap-4">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setProblem(null)
          }}
          maxLength={40}
          placeholder="Folder name"
          aria-label="New folder name"
          aria-invalid={!!problem}
          className={field}
        />
        <button type="submit" className="link shrink-0">
          Add folder
        </button>
      </div>
      <p className="mt-2 text-ink empty:mt-0" role="status">
        {problem}
      </p>
    </form>
  )
}

/** one folder: its name, how many bottles, whether the home page shows it */
function FolderRow({
  id,
  name,
  count,
  shown,
  remove,
  onOpen,
  children,
}: {
  id: string
  name?: string
  count: number
  shown: boolean
  remove?: () => void
  onOpen: (id: string) => void
  children: React.ReactNode
}) {
  const [confirm, setConfirm] = useState(false)
  const label = name ?? id
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line py-3">
      <div className="flex min-w-0 flex-1 basis-40 flex-col text-ink">
        {children}
        <span className="text-muted">{count === 0 ? 'Empty' : `${count} ${count === 1 ? 'bottle' : 'bottles'}`}{shown ? '' : ' · hidden'}</span>
      </div>
      {remove && (
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById(`rename-${id}`) as HTMLInputElement | null
            el?.focus()
            el?.select()
          }}
          className="link-quiet"
          aria-label={`Rename ${label}`}
        >
          Rename
        </button>
      )}
      <button type="button" onClick={() => onOpen(id)} className="link-quiet" aria-label={`Open ${label}`}>
        Open
      </button>
      {remove &&
        (confirm ? (
          <span className="text-muted">
            Delete?{' '}
            <button type="button" onClick={remove} className="link text-ink">
              Yes
            </button>{' '}
            ·{' '}
            <button type="button" onClick={() => setConfirm(false)} className="link-quiet" autoFocus>
              No
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} className="link-quiet" aria-label={`Delete ${label}`}>
            Delete
          </button>
        ))}
      <Switch label={`Show ${label} on the home page`} on={shown} onChange={() => toggleHidden(id)}>
        <span className="sr-only">Show on the home page</span>
      </Switch>
    </li>
  )
}

/** the name is the field: edit it in place, it saves when you leave it */
function RenameField({ folder }: { folder: Folder }) {
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <>
      <input
        key={folder.name}
        id={`rename-${folder.id}`}
        defaultValue={folder.name}
        maxLength={40}
        aria-label={`Rename ${folder.name}`}
        aria-invalid={!!problem}
        onBlur={async (e) => {
          const v = e.target.value
          if (v.trim() === folder.name) return setProblem(null)
          const p = await nameProblem(v, folder.id)
          setProblem(p)
          if (p) return
          await renameFolder(folder.id, v)
        }}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="w-full rounded-none bg-transparent text-ink underline decoration-ink/15 decoration-1 underline-offset-4 outline-none no-ring transition-[text-decoration-color] hover:decoration-ink/40 focus:decoration-ink"
      />
      {problem && <span role="status">{problem}</span>}
    </>
  )
}

function Switch({ on, onChange, label, children }: { on: boolean; onChange: (v: boolean) => void; label: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-3 text-ink">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-[24px] w-[40px] shrink-0 rounded-full transition-colors duration-200 ${on ? 'bg-ink' : 'bg-ink/15'}`}
      >
        <span className={`absolute left-[3px] top-[3px] size-[18px] rounded-full shadow-sm transition-[translate,background-color] duration-200 ${on ? 'translate-x-[16px] bg-paper' : 'bg-white'}`} />
      </button>
      {children}
    </span>
  )
}

/**
 * Search Fragella and add a perfume to the catalogue. Searching only happens on submit:
 * each search uses one of the key's monthly requests. Checking what's left is free.
 */
function FragellaSearch({ initial, onOpen }: { initial: string; onOpen: (id: string) => void }) {
  const [key, setKeyState] = useState(getKey)
  const [draftKey, setDraftKey] = useState('')
  const [q, setQ] = useState(initial)
  const [left, setLeft] = useState<Usage | null>(null)
  const [results, setResults] = useState<FgFragrance[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [added, setAdded] = useState<Set<string>>(new Set())

  const refreshUsage = (k: string) =>
    usage(k)
      .then(setLeft)
      .catch((e) => setProblem(e instanceof FragellaError ? e.message : 'Couldn’t check the key.'))
  useEffect(() => {
    if (key) refreshUsage(key)
  }, [key])

  if (!key)
    return (
      <>
        <dd className="text-muted">
          Search Fragella’s database and add a perfume to the catalogue. It needs an API key from{' '}
          <a href="https://api.fragella.com/" target="_blank" rel="noreferrer" className="link text-ink">
            api.fragella.com
          </a>
          ; the free plan has 20 searches a month. The key stays in this browser and is left out of backups.
        </dd>
        <dd className="mt-5">
          <form
            className="flex items-end gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              const k = draftKey.trim()
              if (!k) return
              setKey(k)
              setKeyState(k)
              setDraftKey('')
              setProblem('')
            }}
          >
            <input
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="API key"
              aria-label="Fragella API key"
              autoComplete="off"
              spellCheck={false}
              className={field}
            />
            <button type="submit" className="link shrink-0">
              Save key
            </button>
          </form>
        </dd>
      </>
    )

  const run = async (e: React.FormEvent) => {
    e.preventDefault()
    const s = q.trim()
    if (s.length < 3) return setProblem('Type at least three letters.')
    setBusy(true)
    setProblem('')
    try {
      setResults(await search(key, s))
    } catch (err) {
      setProblem(err instanceof FragellaError ? err.message : 'That search didn’t work.')
    } finally {
      setBusy(false)
      refreshUsage(key)
    }
  }

  return (
    <>
      <dd className="text-muted">
        Each search uses one of the key’s monthly requests
        {left ? `: ${left.remaining} of ${left.limit} left.` : '.'}{' '}
        <button
          type="button"
          onClick={() => {
            setKey('')
            setKeyState('')
            setLeft(null)
            setResults(null)
          }}
          className="link-quiet"
        >
          Remove key
        </button>
      </dd>
      <dd className="mt-5">
        <form className="flex items-end gap-4" onSubmit={run}>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setProblem('')
            }}
            placeholder="Name or house"
            aria-label="Search Fragella"
            className={field}
          />
          <button type="submit" className="link shrink-0" disabled={busy}>
            {busy ? 'Searching…' : 'Search'}
          </button>
        </form>
        <p className="mt-2 text-ink empty:mt-0" role="status">
          {problem || (results && !results.length ? `Fragella has nothing for “${q.trim()}”.` : '')}
        </p>
        {results && results.length > 0 && (
          <ul className="flex flex-col">
            {results.map((f) => {
              const p = toPerfume(f)
              const id = idFor(f)
              const have = byId.has(id) || added.has(id)
              const same = !have ? sameAsSeed(p.house, p.name, p.concentration) : undefined
              return (
                <li key={id} className="flex items-center gap-4 border-t border-line py-3">
                  {p.photo ? (
                    <span className="photo-chip shrink-0">
                      <img src={p.photo} alt="" loading="lazy" className="photo-blend block size-10 object-contain" />
                    </span>
                  ) : (
                    <span className="size-10 shrink-0" />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-ink">{p.name}</span>
                    <span className="text-muted">{[p.house, p.concentration, p.year, p.gender].filter(Boolean).join(' · ')}</span>
                  </div>
                  {have ? (
                    <button type="button" onClick={() => onOpen(id)} className="link-quiet shrink-0">
                      Added · Open
                    </button>
                  ) : same ? (
                    <button type="button" onClick={() => onOpen(same)} className="link-quiet shrink-0" title="This one came with wiff">
                      In wiff · Open
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={async () => {
                        await addPerfume(p)
                        setAdded((s) => new Set(s).add(id))
                      }}
                      className="link shrink-0"
                      aria-label={`Add ${p.house} ${p.name}`}
                    >
                      Add
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </dd>
    </>
  )
}

/** the id of a seed perfume that is the same bottle: same house, name and concentration */
function sameAsSeed(house: string, name: string, conc: string) {
  const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const h = n(house)
  const nm = n(name)
  return catalog.find(
    (p) =>
      !p.source &&
      (h.startsWith(n(p.house)) || n(p.house).startsWith(h)) &&
      (nm === n(p.name) || nm === `${n(p.house)} ${n(p.name)}`) &&
      (!conc || n(conc) === n(p.concentration)),
  )?.id
}
