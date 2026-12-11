import { motion, useReducedMotion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { FileIcon, Folder, SettingsAppIcon } from './DesktopIcons'
import { ChevronRightIcon } from './Icons'

/** men / women / unisex / notes / settings, or `c_…` for a folder the user made */
export type FolderId = string

export const ease = [0.16, 1, 0.3, 1] as const
export const iconMove = { duration: 0.6, ease }

/** the icon for a desktop item; folders can hold a fan of photos that rise out when `hot` */
export function Glyph({
  id,
  photos = [],
  hot = false,
  open = false,
  empty = false,
  written = false,
}: {
  id: FolderId
  photos?: string[]
  hot?: boolean
  open?: boolean
  empty?: boolean
  written?: boolean
}) {
  const reduce = useReducedMotion()
  const live = hot && !reduce
  if (id === 'notes') return <FileIcon written={written} live={live} />
  if (id === 'settings') return <SettingsAppIcon live={live} />
  const fan = live
  return (
    <Folder empty={empty} open={open && !reduce}>
      {empty && (
        // an empty folder still has something to show: a slip of paper that says so
        <motion.svg
          viewBox="0 0 60 40"
          aria-hidden
          initial={false}
          animate={fan ? { y: '-78%', rotate: -4 } : { y: '0%', rotate: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 22 }}
          className="absolute left-[16%] top-[27%] w-[68%] drop-shadow-[0_1px_2px_rgb(0_0_0/0.14)]"
        >
          <path d="M3 0h46l8 8v29a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3z" fill="#fff" />
          <path d="M49 0v6a2 2 0 0 0 2 2h6" fill="#ececec" />
          <text x="29" y="24" textAnchor="middle" fontSize="8.5" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" fill="#6f6f6b">
            nothing yet
          </text>
        </motion.svg>
      )}
      {photos.slice(0, 3).map((src, i, all) => {
        const k = all.length === 1 ? 0 : i - (all.length - 1) / 2
        return (
          <motion.img
            key={src}
            src={src}
            alt=""
            draggable={false}
            initial={false}
            animate={fan ? { y: '-82%', x: `${k * 52}%`, rotate: k * 12 } : { y: '0%', x: '0%', rotate: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26, delay: fan ? i * 0.04 : 0 }}
            style={{ zIndex: k === 0 ? 2 : 1 }}
            className="absolute left-[27%] top-[27%] h-[58%] w-[46%] rounded-[5px] bg-white object-contain p-[3px] shadow-[0_1px_3px_rgb(0_0_0/0.16)]"
          />
        )
      })}
    </Folder>
  )
}

/**
 * An opened folder. One row above the contents: a Finder-style path on the left (wiff › men, "wiff" goes back)
 * and one control on the right (search or a filter). The desktop icon flies into the path's icon.
 */
export default function FolderPage({
  id,
  title,
  meta,
  aside,
  empty,
  onBack,
  written,
  children,
}: {
  id: FolderId
  title: string
  meta?: ReactNode
  /** right side of the row: search or a filter */
  aside?: ReactNode
  empty?: boolean
  onBack: () => void
  written?: boolean
  children: ReactNode
}) {
  const fade = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.18, ease } },
    exit: { opacity: 0, transition: { duration: 0.18 } },
  }
  const [hover, setHover] = useState(false)

  return (
    <div className="mx-auto w-full max-w-[1120px] px-5 pb-40 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 pb-10 pt-20 sm:pb-12 sm:pt-28">
        <nav aria-label="Path" className="min-w-0">
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[20px] leading-tight">
            <motion.li {...fade}>
              <Crumb onClick={onBack} label="Back to wiff" icon={<WiffIcon />} first>
                wiff
              </Crumb>
            </motion.li>
            <motion.li {...fade} aria-hidden>
              <PathSep />
            </motion.li>
            <li aria-current="page" className="flex h-11 items-center gap-2.5 px-2" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
              <motion.span layoutId={`folder-${id}`} transition={iconMove} className="block w-8">
                <Glyph id={id} empty={empty} written={written} hot={hover} />
              </motion.span>
              <motion.h1 {...fade} className="text-ink">
                {title}
              </motion.h1>
            </li>
            {meta && (
              <motion.li {...fade} className="pl-1 text-[15px] text-muted">
                {meta}
              </motion.li>
            )}
          </ol>
        </nav>

        {aside && <motion.div {...fade}>{aside}</motion.div>}
      </header>

      <motion.div {...fade}>{children}</motion.div>
    </div>
  )
}

/** a parent in the path: muted, darkens on hover */
export function Crumb({ onClick, label, icon, first, children }: { onClick: () => void; label: string; icon: ReactNode; first?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`flex h-11 items-center gap-2.5 rounded-xl px-2 text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink ${first ? '-ml-2' : ''}`}
    >
      {icon}
      {children}
    </button>
  )
}
export const PathSep = () => <ChevronRightIcon width={18} height={18} className="text-ink/30" />
export const WiffIcon = () => <img src="/icon.svg" alt="" className="size-8 drop-shadow-[0_1px_2px_rgb(17_17_17/0.12)]" />
