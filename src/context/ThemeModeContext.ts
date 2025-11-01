import { createContext, useContext } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

interface ThemeModeContextType {
    mode: ThemeMode
    setMode: (mode: ThemeMode) => void
}

export const ThemeModeContext = createContext<ThemeModeContextType | undefined>(undefined)

export function useThemeMode() {
    const context = useContext(ThemeModeContext)
    if (!context) {
        throw new Error('useThemeMode must be used within ThemeModeProvider')
    }
    return context
}
