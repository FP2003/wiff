import { useEffect, useState } from 'react'

/** 'auto' follows the system; light and dark pin it. Kept per device in localStorage so index.html can apply it before first paint */
export type Theme = 'auto' | 'light' | 'dark'
const KEY = 'wiff-theme'

export function getTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY)
    return t === 'light' || t === 'dark' ? t : 'auto'
  } catch {
    return 'auto'
  }
}

export function applyTheme(t: Theme) {
  const root = document.documentElement
  if (t === 'auto') delete root.dataset.theme
  else root.dataset.theme = t
}

export function useTheme() {
  const [theme, set] = useState<Theme>(getTheme)
  useEffect(() => {
    applyTheme(theme)
    try {
      if (theme === 'auto') localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, theme)
    } catch {
      /* private mode: the choice lasts for this visit */
    }
  }, [theme])
  return [theme, set] as const
}
