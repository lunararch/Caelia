import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import LayersIcon from '@mui/icons-material/Layers'
import MapIcon from '@mui/icons-material/Map'
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy'
import ScheduleIcon from '@mui/icons-material/Schedule'
import TuneIcon from '@mui/icons-material/Tune'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import { Link } from "react-router"
import { useUser } from '../context/UserContext'

interface NavigationProps {
    isOpen: boolean
    onClose: () => void
}

export function Navigation({ isOpen, onClose }: NavigationProps) {
    const { user } = useUser()
    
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
    
    return (
        <Drawer open={isOpen} onClose={onClose}>
            <List sx={{ width: 250 }}>
                {filteredMenuItems.map((menuItem) => (
                    <ListItem disableGutters key={menuItem.link}>
                        <ListItemButton component={Link} to={menuItem.link} onClick={onClose}>
                            <ListItemIcon>{menuItem.icon}</ListItemIcon>
                            <ListItemText primary={menuItem.label} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Drawer>
    )
}
