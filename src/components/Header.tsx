import { Box, Divider, IconButton, Stack, Typography, Button } from "@mui/material"
import MenuIcon from "@mui/icons-material/Menu"
import { useUser } from "../context/UserContext.ts"

interface HeaderProps {
    onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
    const { user, logout } = useUser()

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
            <Stack direction="row" sx={{ p: 2, justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Stack direction="row" spacing={2} alignItems="center">
                    <IconButton onClick={onMenuClick}>
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h5">Domotica App</Typography>
                </Stack>
                {user && (
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Typography variant="body1">{user.username} ({user.role})</Typography>
                        <Button variant="outlined" onClick={logout}>Logout</Button>
                    </Stack>
                )}
            </Stack>
            <Divider />
        </Box>
    )
}
