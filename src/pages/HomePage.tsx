import { Box, Typography } from '@mui/material'
import { ActiveSceneIndicator } from '../components/ActiveSceneIndicator.tsx'

export function HomePage() {
    return (
        <Box display="flex" flexDirection="column" alignItems="center" gap={{ xs: 2, sm: 3, md: 4 }} p={{ xs: 2, sm: 3, md: 4 }}>
            <Box sx={{ width: '100%', maxWidth: 800 }}>
                <ActiveSceneIndicator />
            </Box>
            <Typography variant="h3" sx={{ fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' }, textAlign: 'center' }}>
                Welkom bij de Caelia
            </Typography>
            <Typography variant="body1" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' }, textAlign: 'center', px: { xs: 2, sm: 0 } }}>
                Gebruik het menu om te navigeren naar de verschillende onderdelen van de applicatie.
            </Typography>
        </Box>
    )
}
