import { createContext, useLayoutEffect, useState, type ReactNode } from 'react'

const key = 'biochemx:v1:ui:theme'
export const ThemeContext = createContext<{ dark: boolean; toggle(): void }>({ dark: false, toggle() {} })

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem(key) === 'dark' } catch { return false }
  })
  useLayoutEffect(() => {
    const theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(key, theme) } catch { /* Session-only theme */ }
  }, [dark])
  return <ThemeContext.Provider value={{ dark, toggle: () => setDark(prev => !prev) }}>
    {children}
  </ThemeContext.Provider>
}
