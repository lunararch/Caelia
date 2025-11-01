import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ThemeModeContext } from './ThemeModeContext'
import type { ThemeMode } from './ThemeModeContext'

interface ThemeModeProviderProps {
    children: ReactNode
}

export default function ThemeModeProvider({ children }: ThemeModeProviderProps) {
    const [mode, setModeState] = useState<ThemeMode>(() => {
        const saved = localStorage.getItem('themeMode')
        return (saved as ThemeMode) || 'system'
    })

    const setMode = (newMode: ThemeMode) => {
        setModeState(newMode)
        localStorage.setItem('themeMode', newMode)
    }

    useEffect(() => {
        if (mode === 'system') {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
            
            const handleChange = () => {
                // Force a re-render by updating a dummy state
            }
            
            mediaQuery.addEventListener('change', handleChange)
            return () => mediaQuery.removeEventListener('change', handleChange)
        }
    }, [mode])

    const value = useMemo(() => ({ mode, setMode }), [mode])

    return (
        <ThemeModeContext.Provider value={value}>
            {children}
        </ThemeModeContext.Provider>
    )
}
