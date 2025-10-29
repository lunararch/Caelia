import { Card, CardContent, CardHeader, Chip, Divider, IconButton, Stack, Typography, Box } from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import LightbulbIcon from '@mui/icons-material/Lightbulb'
import ThermostatIcon from '@mui/icons-material/Thermostat'
import LockIcon from '@mui/icons-material/Lock'
import VolumeUpIcon from '@mui/icons-material/VolumeUp'
import type { Control, ControlType } from '../model/control.ts'

const getControlIcon = (type: ControlType) => {
    switch(type) {
        case 'licht': return <LightbulbIcon />
        case 'verwarming': return <ThermostatIcon />
        case 'deurslot': return <LockIcon />
        case 'audio': return <VolumeUpIcon />
        default: return <LightbulbIcon />
    }
}

const getControlColor = (type: ControlType) => {
    const colors: Record<ControlType, string> = {
        licht: '#FFC107',
        verwarming: '#FF5722',
        deurslot: '#607D8B',
        audio: '#9C27B0'
    }
    return colors[type]
}

interface ControlCardProps {
    control: Control
    onEdit: (control: Control) => void
}

export function ControlCard({ control, onEdit }: ControlCardProps) {
    return (
        <Card 
            elevation={2}
            sx={{ 
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                }
            }}
        >
            <CardHeader
                avatar={
                    <Box 
                        sx={{ 
                            color: getControlColor(control.type),
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        {getControlIcon(control.type)}
                    </Box>
                }
                title={<Typography variant="h6">{control.naam}</Typography>}
                subheader={
                    <Chip 
                        label={control.type} 
                        size="small" 
                        sx={{ 
                            mt: 0.5,
                            backgroundColor: getControlColor(control.type),
                            color: 'white'
                        }} 
                    />
                }
                action={
                    <IconButton onClick={() => onEdit(control)}>
                        <EditIcon />
                    </IconButton>
                }
            />
            <CardContent>
                <Stack spacing={1}>
                    <Typography variant="body2" color="text.secondary">
                        <strong>UPC:</strong> {control.upc}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        <strong>Positie:</strong> ({control.x}, {control.y})
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    {control.type === 'licht' && (
                        <>
                            <Typography variant="body2" color="text.secondary">
                                {(control.defaultWaarde as { on_off: string; brightness: number }).on_off === 'on' ? '🟢 Aan' : '⚫ Uit'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                💡 {(control.defaultWaarde as { on_off: string; brightness: number }).brightness}% helderheid
                            </Typography>
                        </>
                    )}
                    {control.type === 'verwarming' && (
                        <Typography variant="body2" color="text.secondary">
                            🌡️ {(control.defaultWaarde as { temperature: number }).temperature}°C
                        </Typography>
                    )}
                    {control.type === 'deurslot' && (
                        <Typography variant="body2" color="text.secondary">
                            {(control.defaultWaarde as { locked: boolean }).locked ? '🔒 Op slot' : '🔓 Open'}
                        </Typography>
                    )}
                    {control.type === 'audio' && (
                        <>
                            <Typography variant="body2" color="text.secondary">
                                🔊 Volume: {(control.defaultWaarde as { volume: number; playlist: string }).volume}/20
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                🎵 {(control.defaultWaarde as { volume: number; playlist: string }).playlist}
                            </Typography>
                        </>
                    )}
                    {control.omschrijving && (
                        <>
                            <Divider sx={{ my: 1 }} />
                            <Typography variant="body2" color="text.secondary">
                                {control.omschrijving}
                            </Typography>
                        </>
                    )}
                </Stack>
            </CardContent>
        </Card>
    )
}

export { getControlIcon, getControlColor }
