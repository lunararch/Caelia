import { Box, Divider, IconButton, Stack, Typography, Button, Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material"
import MenuIcon from "@mui/icons-material/Menu"
import Brightness4Icon from "@mui/icons-material/Brightness4"
import Brightness7Icon from "@mui/icons-material/Brightness7"
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightness"
import CheckIcon from "@mui/icons-material/Check"
import { useUser } from "../context/UserContext.ts"
import { useThemeMode } from "../context/ThemeModeContext.ts"
import { useState } from "react"

interface HeaderProps {
    onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
    const { user, logout } = useUser()
    const { mode, setMode } = useThemeMode()
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

    const handleThemeMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget)
    }

    const handleThemeMenuClose = () => {
        setAnchorEl(null)
    }

    const handleThemeChange = (newMode: 'light' | 'dark' | 'system') => {
        setMode(newMode)
        handleThemeMenuClose()
    }

    const getThemeIcon = () => {
        switch (mode) {
            case 'light':
                return <Brightness7Icon />
            case 'dark':
                return <Brightness4Icon />
            case 'system':
                return <SettingsBrightnessIcon />
        }
    }

    return (
        <Box sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            zIndex: 1200,
            bgcolor: 'background.paper',
            boxShadow: 1
        }}>
            <Stack 
                direction="row" 
                sx={{ 
                    p: { xs: 1.5, sm: 2 },
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    width: '100%' 
                }}
            >
                <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
                    <IconButton onClick={onMenuClick}>
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h5" sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                        Caelia
                    </Typography>
                </Stack>
                {user && (
                    <Stack direction="row" spacing={{ xs: 0.5, sm: 2 }} alignItems="center">
                        <IconButton 
                            onClick={handleThemeMenuOpen}
                            title="Thema wijzigen"
                        >
                            {getThemeIcon()}
                        </IconButton>
                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleThemeMenuClose}
                        >
                            <MenuItem onClick={() => handleThemeChange('light')}>
                                <ListItemIcon>
                                    {mode === 'light' && <CheckIcon />}
                                </ListItemIcon>
                                <ListItemText>Licht</ListItemText>
                            </MenuItem>
                            <MenuItem onClick={() => handleThemeChange('dark')}>
                                <ListItemIcon>
                                    {mode === 'dark' && <CheckIcon />}
                                </ListItemIcon>
                                <ListItemText>Donker</ListItemText>
                            </MenuItem>
                            <MenuItem onClick={() => handleThemeChange('system')}>
                                <ListItemIcon>
                                    {mode === 'system' && <CheckIcon />}
                                </ListItemIcon>
                                <ListItemText>Systeem</ListItemText>
                            </MenuItem>
                        </Menu>
                        <Typography 
                            variant="body1" 
                            sx={{ display: { xs: 'none', md: 'block' } }}
                        >
                            {user.username} ({user.role})
                        </Typography>
                        <Button 
                            variant="outlined" 
                            size="small"
                            onClick={logout}
                            sx={{ minWidth: { xs: 'auto', sm: '64px' } }}
                        >
                            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Logout</Box>
                            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Exit</Box>
                        </Button>
                    </Stack>
                )}
            </Stack>
            <Divider />
        </Box>
    )
}
