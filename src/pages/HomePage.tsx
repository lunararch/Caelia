import { Box, Typography } from '@mui/material'
import { ActiveSceneIndicator } from '../components/ActiveSceneIndicator.tsx'

export function HomePage() {
    return (
        <Box display="flex" flexDirection="column" alignItems="center" gap={4} p={4}>
            <Box sx={{ width: '100%', maxWidth: 800 }}>
                <ActiveSceneIndicator />
            </Box>
            <Typography variant="h3">Welkom bij de Domotica App</Typography>
            <Typography variant="body1">
                Gebruik het menu om te navigeren naar de verschillende onderdelen van de applicatie.
            </Typography>
        </Box>
    )
}
