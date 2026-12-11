import { useEffect, useRef } from 'react'
import { byId } from '../data/catalog'
import type { ShelfItem } from '../data/types'
import { updateShelf } from '../lib/db'

const field = 'mt-1 w-full border-b border-ink/15 bg-transparent pb-1.5 text-ink outline-none transition-colors placeholder:text-muted focus:border-ink'

/** purchase details for a bottle in one of your folders; every field is optional */
export function PurchaseSheet({ id, item, onClose }: { id: string; item?: ShelfItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    d.addEventListener('close', onClose)
    return () => d.removeEventListener('close', onClose)
  }, [onClose])
  const p = byId.get(id)!

  return (
    <dialog ref={ref} {...({ closedby: 'any' } as object)} aria-labelledby="ps-title" className="sheet rounded-t-[28px] border border-b-0 border-line bg-surface p-0 text-ink">
      <form
        method="dialog"
        className="flex flex-col gap-7 px-7 pb-8 pt-7"
        onSubmit={(e) => {
          const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
          if (submitter?.value !== 'save') return
          const f = new FormData(e.currentTarget)
          const num = (k: string) => (f.get(k) ? Number(f.get(k)) : undefined)
          const str = (k: string) => (f.get(k) as string) || undefined
          updateShelf(id, { sizeMl: num('size'), pricePaid: num('price'), purchaseDate: str('date'), purchasedFrom: str('from') })
        }}
      >
        <div>
          <h1 id="ps-title">{p.name}</h1>
          <p className="text-muted">What you paid and where. Every field is optional.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          <label className="text-muted">
            Size, ml
            <input name="size" type="number" min={1} inputMode="numeric" defaultValue={item?.sizeMl} placeholder="100" className={field} autoFocus />
          </label>
          <label className="text-muted">
            Paid, £
            <input name="price" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={item?.pricePaid} placeholder="95.00" className={field} />
          </label>
          <label className="text-muted">
            Bought on
            <input name="date" type="date" defaultValue={item?.purchaseDate ?? new Date().toISOString().slice(0, 10)} className={field} />
          </label>
          <label className="text-muted">
            From
            <input name="from" defaultValue={item?.purchasedFrom} placeholder="Selfridges" className={field} />
          </label>
        </div>
        <div className="flex justify-end gap-6">
          <button value="skip" className="link-quiet">
            Skip
          </button>
          <button value="save" className="link">
            Save
          </button>
        </div>
      </form>
    </dialog>
  )
}
