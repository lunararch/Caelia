import { Box, Chip, Typography, Paper } from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useTimeslotPolling } from '../hooks/useTimeslotPolling.ts'
import { useScenes } from '../hooks/useScenes.ts'

export function ActiveSceneIndicator() {
    const { activeSceneId, activeTimeslot } = useTimeslotPolling()
    const { scenes } = useScenes()

    if (!activeSceneId) {
        return null
    }

    const activeScene = scenes?.find(s => s.id === activeSceneId)
    
    if (!activeScene) return null

    return (
        <Paper 
            elevation={2} 
            sx={{ 
                p: { xs: 1.5, sm: 2 }, 
                mb: { xs: 2, sm: 3 }, 
                bgcolor: 'success.light',
                color: 'success.contrastText',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                gap: { xs: 1, sm: 2 }
            }}
        >
            <CheckCircleIcon sx={{ fontSize: { xs: 24, sm: 28, md: 32 } }} />
            <Box sx={{ flexGrow: 1, textAlign: { xs: 'center', sm: 'left' } }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                    Actieve Scène: {activeScene.naam}
                </Typography>
                {activeTimeslot && (
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                        Via tijdslot: {activeTimeslot.startTime} - {activeTimeslot.endTime}
                    </Typography>
                )}
            </Box>
            <Chip 
                label="ACTIEF" 
                color="success" 
                size="small"
                sx={{ fontWeight: 'bold', fontSize: { xs: '0.7rem', sm: '0.8125rem' } }}
            />
        </Paper>
    )
}
