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
                p: 2, 
                mb: 3, 
                bgcolor: 'success.light',
                color: 'success.contrastText',
                display: 'flex',
                alignItems: 'center',
                gap: 2
            }}
        >
            <CheckCircleIcon sx={{ fontSize: 32 }} />
            <Box sx={{ flexGrow: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    Actieve Scène: {activeScene.naam}
                </Typography>
                {activeTimeslot && (
                    <Typography variant="body2">
                        Via tijdslot: {activeTimeslot.startTime} - {activeTimeslot.endTime}
                    </Typography>
                )}
            </Box>
            <Chip 
                label="ACTIEF" 
                color="success" 
                size="small"
                sx={{ fontWeight: 'bold' }}
            />
        </Paper>
    )
}
