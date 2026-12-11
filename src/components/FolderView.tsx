import { useDraggable } from '@dnd-kit/core'
import { AnimatePresence, motion } from 'motion/react'
import { byId } from '../data/catalog'
import type { Folder, Perfume, ShelfItem } from '../data/types'
import { removeFrom } from '../lib/db'
import DragArea from './DragArea'
import FolderPage, { ease } from './FolderPage'
import Tile from './Tile'

/** one of your folders: the bottles you put there, each with a hairline showing how much is left */
export default function FolderView({
  folder,
  perfumeIds,
  shelf,
  others,
  onOpen,
  onBack,
}: {
  folder: Folder
  perfumeIds: string[]
  shelf: Map<string, ShelfItem>
  /** your other folders, for the drag dock */
  others: Folder[]
  onOpen: (id: string) => void
  onBack: () => void
}) {
  const totalMl = perfumeIds.reduce((n, id) => n + (shelf.get(id)?.sizeMl ?? 0), 0)
  return (
    <DragArea folders={others} from={folder.id}>
      <FolderPage
        id={folder.id}
        empty={perfumeIds.length === 0}
        title={folder.name}
        meta={perfumeIds.length ? `${perfumeIds.length} ${perfumeIds.length === 1 ? 'bottle' : 'bottles'}${totalMl ? ` · ${totalMl} ml` : ''}` : 'Empty'}
        onBack={onBack}
      >
        {perfumeIds.length === 0 ? (
          <p className="max-w-[34ch] text-muted">Nothing here yet. Open men, women or unisex and drag a bottle onto this folder, or use Add to folder.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            <AnimatePresence initial={false}>
              {perfumeIds.map((id, i) => (
                <motion.li key={id} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.6, ease }}>
                  <FolderTile folderId={folder.id} item={shelf.get(id)} perfume={byId.get(id)!} index={i} onOpen={() => onOpen(id)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </FolderPage>
    </DragArea>
  )
}

function FolderTile({ folderId, item, perfume: p, index, onOpen }: { folderId: string; item?: ShelfItem; perfume: Perfume; index: number; onOpen: () => void }) {
  // pointer/touch drag only: Enter/Space keep opening the bottle
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: `in:${p.id}` })
  const { onKeyDown: _kbd, ...pointerListeners } = listeners ?? {}
  const fill = item?.fillPct ?? 100
  const wears = item?.wears.length ?? 0
  return (
    <div ref={setNodeRef} className={`touch-manipulation select-none transition-opacity ${isDragging ? 'opacity-30' : ''}`}>
      <Tile
        perfume={p}
        index={index}
        size="sm"
        onOpen={onOpen}
        buttonProps={pointerListeners as React.ButtonHTMLAttributes<HTMLButtonElement>}
        meta={wears ? `Worn ${wears} ${wears === 1 ? 'time' : 'times'}` : 'Not worn yet'}
        below={
          <>
            <div className="mx-1 mt-2 h-px bg-ink/10" role="img" aria-label={`${fill}% left`}>
              <motion.div className="h-px bg-ink" initial={{ width: 0 }} animate={{ width: `${fill}%` }} transition={{ duration: 1, ease }} />
            </div>
            <div className="mt-2 px-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
              <button type="button" onClick={() => removeFrom(p.id, folderId)} className="link-quiet" aria-label={`Remove ${p.name} from this folder`}>
                Remove from folder
              </button>
            </div>
          </>
        }
      />
    </div>
  )
}
