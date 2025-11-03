import { 
    Drawer, 
    List, 
    ListItem, 
    ListItemButton, 
    ListItemIcon, 
    ListItemText,
    Box,
    Typography,
    Divider,
    Avatar,
    alpha
} from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import LayersIcon from '@mui/icons-material/Layers'
import MapIcon from '@mui/icons-material/Map'
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy'
import ScheduleIcon from '@mui/icons-material/Schedule'
import TuneIcon from '@mui/icons-material/Tune'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import { Link, useLocation } from "react-router"
import { useUser } from '../context/UserContext'
import logoLight from "../assets/caelia-logo-light.svg"
import logoDark from "../assets/caelia-logo-dark.svg"
import { useThemeMode } from '../context/ThemeModeContext'

interface NavigationProps {
    isOpen: boolean
    onClose: () => void
}

export function Navigation({ isOpen, onClose }: NavigationProps) {
    const { user } = useUser()
    const location = useLocation()
    const { mode } = useThemeMode()
    
    const menuItems = [
        { label: 'Home', link: '/', icon: <HomeIcon />, roles: ['admin', 'gebruiker'] },
        { label: 'AI Assistent', link: '/ai-assistent', icon: <SmartToyIcon />, roles: ['admin', 'gebruiker'] },
        { label: 'Mijn Controls', link: '/controls', icon: <TuneIcon />, roles: ['gebruiker'] },
        { label: 'Plattegrond Weergave', link: '/plattegrond', icon: <MapIcon />, roles: ['admin', 'gebruiker'] },
        { label: user?.role === 'admin' ? 'Scènes Beheren' : 'Mijn Scènes', link: '/scenes', icon: <TheaterComedyIcon />, roles: ['admin', 'gebruiker'] },
        { label: 'Verdiepingen Beheren', link: '/verdiepingen', icon: <LayersIcon />, roles: ['admin'] },
        { label: 'Tijdsloten Beheren', link: '/tijdsloten', icon: <ScheduleIcon />, roles: ['admin'] },
    ]
    
    const filteredMenuItems = menuItems.filter(item => 
        !user || item.roles.includes(user.role)
    )

    const isActive = (path: string) => {
        if (path === '/') {
            return location.pathname === '/' || location.pathname === '/home'
        }
        return location.pathname.startsWith(path)
    }
    
    return (
        <Drawer 
            open={isOpen} 
            onClose={onClose}
            PaperProps={{
                sx: (theme) => ({
                    width: { xs: 260, sm: 280 },
                    backgroundImage: theme.palette.mode === 'dark' 
                        ? `linear-gradient(180deg, ${alpha(theme.palette.primary.dark, 0.15)} 0%, ${theme.palette.background.paper} 100%)`
                        : `linear-gradient(180deg, ${alpha(theme.palette.primary.light, 0.08)} 0%, ${theme.palette.background.paper} 100%)`,
                    borderRight: `1px solid ${theme.palette.divider}`,
                })
            }}
        >
            <Box 
                sx={(theme) => ({ 
                    p: 3,
                    pb: 2,
                    background: theme.palette.mode === 'dark'
                        ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)}, ${alpha(theme.palette.secondary.main, 0.1)})`
                        : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)}, ${alpha(theme.palette.secondary.main, 0.05)})`,
                })}
            >
                {user && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar 
                            sx={(theme) => ({
                                bgcolor: theme.palette.primary.main,
                                width: 48,
                                height: 48,
                                fontWeight: 600,
                                fontSize: '1.25rem',
                                boxShadow: theme.palette.mode === 'dark'
                                    ? `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
                                    : `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                            })}
                        >
                            {user.username.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                            <Typography variant="subtitle1" fontWeight={600}>
                                {user.username}
                            </Typography>
                            <Typography 
                                variant="caption" 
                                sx={(theme) => ({ 
                                    color: theme.palette.text.secondary,
                                    textTransform: 'capitalize',
                                    display: 'inline-block',
                                    px: 1,
                                    py: 0.25,
                                    borderRadius: 1,
                                    bgcolor: theme.palette.mode === 'dark'
                                        ? alpha(theme.palette.primary.main, 0.15)
                                        : alpha(theme.palette.primary.main, 0.08),
                                })}
                            >
                                {user.role}
                            </Typography>
                        </Box>
                    </Box>
                )}
            </Box>

            <Divider sx={{ opacity: 0.6 }} />

            <List sx={{ px: 1.5, py: 2 }}>
                {filteredMenuItems.map((menuItem) => {
                    const active = isActive(menuItem.link)
                    return (
                        <ListItem disableGutters key={menuItem.link} sx={{ mb: 0.5 }}>
                            <ListItemButton 
                                component={Link} 
                                to={menuItem.link} 
                                onClick={onClose}
                                sx={(theme) => ({
                                    px: 2,
                                    py: 1.25,
                                    borderRadius: 2,
                                    transition: 'all 0.2s ease',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    ...(active ? {
                                        bgcolor: theme.palette.mode === 'dark'
                                            ? alpha(theme.palette.primary.main, 0.2)
                                            : alpha(theme.palette.primary.main, 0.12),
                                        color: theme.palette.primary.main,
                                        boxShadow: theme.palette.mode === 'dark'
                                            ? `0 2px 8px ${alpha(theme.palette.primary.main, 0.25)}`
                                            : `0 2px 8px ${alpha(theme.palette.primary.main, 0.15)}`,
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            left: 0,
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: 4,
                                            height: '60%',
                                            borderRadius: '0 4px 4px 0',
                                            bgcolor: theme.palette.primary.main,
                                        },
                                        '& .MuiListItemIcon-root': {
                                            color: theme.palette.primary.main,
                                        },
                                    } : {
                                        '&:hover': {
                                            bgcolor: theme.palette.mode === 'dark'
                                                ? alpha(theme.palette.primary.main, 0.08)
                                                : alpha(theme.palette.primary.main, 0.04),
                                            transform: 'translateX(4px)',
                                        },
                                    }),
                                })}
                            >
                                <ListItemIcon 
                                    sx={{ 
                                        minWidth: 44,
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    {menuItem.icon}
                                </ListItemIcon>
                                <ListItemText 
                                    primary={menuItem.label}
                                    primaryTypographyProps={{
                                        fontSize: '0.95rem',
                                        fontWeight: active ? 600 : 500,
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    )
                })}
            </List>

            <Box sx={{ mt: 'auto', p: 2 }}>
                <Divider sx={{ mb: 2, opacity: 0.6 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    <Box
                        component="img"
                        src={mode === 'dark' ? logoLight : logoDark}
                        alt="Caelia logo"
                        sx={{ width: 28, height: 28, objectFit: 'contain' }}
                    />
                    <Typography
                        variant="subtitle2"
                        sx={(theme) => ({
                            fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
                            fontWeight: 700,
                            letterSpacing: '0.02em',
                            backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            textShadow: `0 1px 3px ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.06)'}`,
                            display: 'inline-block',
                            fontSize: '0.95rem'
                        })}
                    >
                        Caelia
                    </Typography>
                </Box>
            </Box>
        </Drawer>
    )
}
