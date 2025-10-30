import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import LayersIcon from '@mui/icons-material/Layers'
import MapIcon from '@mui/icons-material/Map'
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy'
import ScheduleIcon from '@mui/icons-material/Schedule'
import { Link } from "react-router"

interface NavigationProps {
    isOpen: boolean
    onClose: () => void
}

export function Navigation({ isOpen, onClose }: NavigationProps) {
    return (
        <Drawer open={isOpen} onClose={onClose}>
            <List sx={{ width: 250 }}>
                {[
                    { label: 'Home', link: '/', icon: <HomeIcon /> },
                    { label: 'Verdiepingen Beheren', link: '/verdiepingen', icon: <LayersIcon /> },
                    { label: 'Plattegrond Weergave', link: '/plattegrond', icon: <MapIcon /> },
                    { label: 'Scènes Beheren', link: '/scenes', icon: <TheaterComedyIcon /> },
                    { label: 'Tijdsloten Beheren', link: '/tijdsloten', icon: <ScheduleIcon /> },
                ].map((menuItem) => (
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
