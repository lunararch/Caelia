import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from "react-router"
import { Navigation } from "./components/Navigation.tsx"
import axios from "axios"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { Header } from "./components/Header.tsx"
import { Box, CssBaseline, Experimental_CssVarsProvider as CssVarsProvider, useColorScheme } from "@mui/material"
import { theme } from "./theme/theme.ts"
import UserContextProvider from "./context/UserContextProvider.tsx"
import ThemeModeProvider from "./context/ThemeModeProvider.tsx"
import { useUser } from "./context/UserContext.ts"
import { useThemeMode } from "./context/ThemeModeContext.ts"
import LoginScreen from "./components/LoginScreen.tsx"
import { VerdiepingenPage } from "./pages/VerdiepingenPage.tsx"
import { HomePage } from "./pages/HomePage.tsx"
import { FloorplanPage } from "./pages/FloorplanPage.tsx"
import ScenesAdmin from "./components/ScenesAdmin.tsx"
import TimeslotsAdmin from "./components/TimeslotsAdmin.tsx"
import ControlsDashboard from "./components/ControlsDashboard.tsx"
import { useTimeslotPolling } from "./hooks/useTimeslotPolling.ts"
import { ScenesPage } from "./pages/ScenesPage.tsx"
import { AIAssistantPage } from "./pages/AIAssistantPage.tsx"

axios.defaults.baseURL = 'http://localhost:3001'
const queryClient = new QueryClient()

function MainApp() {
    const { user } = useUser()
    const [isNavigationOpen, setIsNavigationOpen] = useState(false)

    useTimeslotPolling()

    const HEADER_HEIGHT = 80

    if (!user) return <LoginScreen />

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
            <CssBaseline />
            <Header onMenuClick={() => setIsNavigationOpen(true)} />
            <Navigation isOpen={isNavigationOpen} onClose={() => setIsNavigationOpen(false)} />
            <Box 
                component="main" 
                sx={{ 
                    flexGrow: 1, 
                    width: '100%', 
                    maxWidth: '1400px', 
                    mx: 'auto', 
                    px: { xs: 2, sm: 3 },
                    pt: `${HEADER_HEIGHT}px`,
                    pb: { xs: 3, sm: 4 }
                }}
            >
                <Routes>
                    <Route path="/verdiepingen" element={<VerdiepingenPage />} />
                    <Route path="/plattegrond" element={<FloorplanPage />} />
                    <Route path="/controls" element={<ControlsDashboard />} />
                    <Route path="/scenes/admin" element={<ScenesAdmin />} />
                    <Route path="/scenes/user" element={<ScenesPage />} />
                    <Route path="/scenes" element={user.role === 'admin' ? <Navigate to="/scenes/admin" /> : <Navigate to="/scenes/user" />} />
                    <Route path="/tijdsloten" element={<TimeslotsAdmin />} />
                    <Route path="/ai-assistent" element={<AIAssistantPage />} />
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/" element={<Navigate to="/home" />} />
                </Routes>
            </Box>
        </Box>
    )
}

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <ThemeModeProvider>
                    <CssVarsProvider theme={theme}>
                        <UserContextProvider>
                            <ThemedApp />
                        </UserContextProvider>
                    </CssVarsProvider>
                </ThemeModeProvider>
            </BrowserRouter>
        </QueryClientProvider>
    )
}

function ThemedApp() {
    const { mode } = useThemeMode()
    const { setMode: setColorScheme } = useColorScheme()
    
    useEffect(() => {
        setColorScheme(mode)
    }, [mode, setColorScheme])
    
    return <MainApp />
}

export default App