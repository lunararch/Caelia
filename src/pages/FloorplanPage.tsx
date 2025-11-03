import { useState } from 'react'
import { useVerdiepingen } from '../hooks/useVerdiepingen.ts'
import { useKamers } from '../hooks/useKamers.ts'
import { useControls } from '../hooks/useControls.ts'
import {
    Box,
    CircularProgress,
    Alert,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Paper,
    Typography,
    Stack,
    Tooltip,
    IconButton,
    Card,
    CardContent,
    Chip
} from '@mui/material'
import LightbulbIcon from '@mui/icons-material/Lightbulb'
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined'
import ThermostatIcon from '@mui/icons-material/Thermostat'
import LockIcon from '@mui/icons-material/Lock'
import LockOpenIcon from '@mui/icons-material/LockOpen'
import VolumeUpIcon from '@mui/icons-material/VolumeUp'
import VolumeOffIcon from '@mui/icons-material/VolumeOff'
import VolumeMuteIcon from '@mui/icons-material/VolumeMute'
import type { Control } from '../model/control.ts'
import type { Kamer } from '../model/kamer.ts'
import { ControlInteractionDialog } from '../components/ControlInteractionDialog.tsx'
import { useUser } from '../context/UserContext.ts'

const getControlIcon = (control: Control) => {
    switch(control.type) {
        case 'licht': {
            const value = control.waarde as { on_off: string; brightness: number }
            return value.on_off === 'on' ? <LightbulbIcon /> : <LightbulbOutlinedIcon />
        }
        case 'verwarming': 
            return <ThermostatIcon />
        case 'deurslot': {
            const value = control.waarde as { locked: boolean }
            return value.locked ? <LockIcon /> : <LockOpenIcon />
        }
        case 'audio': {
            const value = control.waarde as { volume: number; playlist: string }
            if (value.volume === 0) return <VolumeOffIcon />
            if (value.volume < 5) return <VolumeMuteIcon />
            return <VolumeUpIcon />
        }
        default: 
            return <LightbulbIcon />
    }
}

const getControlColor = (control: Control) => {
    switch(control.type) {
        case 'licht': {
            const value = control.waarde as { on_off: string; brightness: number }
            if (value.on_off === 'off') return '#9E9E9E'
            const brightness = value.brightness / 100
            return `rgba(255, 193, 7, ${0.3 + brightness * 0.7})`
        }
        case 'verwarming': {
            const value = control.waarde as { temperature: number }
            if (value.temperature <= 15) return '#2196F3'
            if (value.temperature <= 18) return '#00BCD4'
            if (value.temperature <= 21) return '#4CAF50'
            if (value.temperature <= 24) return '#FF9800'
            return '#F44336'
        }
        case 'deurslot': {
            const value = control.waarde as { locked: boolean }
            return value.locked ? '#607D8B' : '#8BC34A'
        }
        case 'audio': {
            const value = control.waarde as { volume: number; playlist: string }
            if (value.volume === 0) return '#9E9E9E'
            if (value.volume < 10) return '#9C27B0'
            return '#7B1FA2'
        }
    }
}

function KamerFloorplanView({ kamerId, kamer, onControlClick }: { kamerId: string, kamer: Kamer, onControlClick: (control: Control) => void }) {
    const { controls } = useControls(kamerId)

    return (
        <Paper
            elevation={2}
            sx={{
                position: 'absolute',
                left: kamer.x,
                top: kamer.y,
                width: kamer.width,
                height: kamer.height,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                border: { xs: '1px solid', sm: '2px solid' },
                borderColor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                transition: 'all 0.2s',
                '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    boxShadow: 6,
                    zIndex: 10
                }
            }}
        >
            <Typography
                variant="caption"
                sx={{
                    position: 'absolute',
                    top: { xs: 2, sm: 4 },
                    left: { xs: 2, sm: 4 },
                    fontWeight: 'bold',
                    fontSize: { xs: '0.6rem', sm: '0.7rem' },
                    backgroundColor: 'primary.main',
                    color: 'white',
                    px: { xs: 0.5, sm: 1 },
                    py: 0.5,
                    borderRadius: 1
                }}
            >
                {kamer.naam}
            </Typography>
            
            {controls?.map(c => (
                <Tooltip key={c.id} title={`${c.naam} (${c.type})`} arrow placement="top">
                    <IconButton
                        size="small"
                        onClick={() => onControlClick(c)}
                        sx={{
                            position: 'absolute',
                            left: c.x,
                            top: c.y,
                            transform: 'translate(-50%, -50%)',
                            backgroundColor: 'white',
                            color: getControlColor(c),
                            border: { xs: '1px solid', sm: '2px solid' },
                            borderColor: getControlColor(c),
                            width: { xs: 24, sm: 28, md: 32 },
                            height: { xs: 24, sm: 28, md: 32 },
                            '& svg': {
                                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' }
                            },
                            '&:hover': {
                                backgroundColor: getControlColor(c),
                                color: 'white',
                                transform: 'translate(-50%, -50%) scale(1.3)',
                            }
                        }}
                    >
                        {getControlIcon(c)}
                    </IconButton>
                </Tooltip>
            ))}
        </Paper>
    )
}

export function FloorplanPage() {
    const { verdiepingen, isLoading, isError } = useVerdiepingen()
    const [selectedVerdiepingId, setSelectedVerdiepingId] = useState<string>('')
    const [selectedControl, setSelectedControl] = useState<Control | null>(null)
    const { user } = useUser()

    const selectedVerdieping = verdiepingen?.find(v => v.id === selectedVerdiepingId)
    const { kamers } = useKamers(selectedVerdiepingId || '')

    if (isLoading) return <CircularProgress />
    if (isError || !verdiepingen) return <Alert severity="error">Fout bij het laden van verdiepingen</Alert>

    if (verdiepingen.length > 0 && !selectedVerdiepingId) {
        setSelectedVerdiepingId(verdiepingen[0].id)
    }
    
    const handleControlClick = (control: Control) => {
        if (user?.role === 'gebruiker') {
            setSelectedControl(control)
        }
    }

    return (
        <Box sx={{ py: { xs: 2, sm: 3 } }}>
            <Stack spacing={{ xs: 2, sm: 3 }}>
                <Card elevation={3}>
                    <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                        <Stack spacing={2}>
                            <Typography variant="h4" component="h1" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
                                Plattegrond Weergave
                            </Typography>
                            
                            <FormControl fullWidth size="small">
                                <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Selecteer Verdieping</InputLabel>
                                <Select
                                    value={selectedVerdiepingId}
                                    label="Selecteer Verdieping"
                                    onChange={e => setSelectedVerdiepingId(e.target.value)}
                                    sx={{
                                        '& .MuiSelect-select': {
                                            fontSize: { xs: '0.875rem', sm: '1rem' }
                                        }
                                    }}
                                >
                                    {verdiepingen?.map(v => (
                                        <MenuItem key={v.id} value={v.id}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{v.naam}</Typography>
                                                <Chip 
                                                    label={`${v.width} × ${v.height}`} 
                                                    size="small" 
                                                    variant="outlined"
                                                    sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }}
                                                />
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {selectedVerdieping && (
                                <Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                        {selectedVerdieping.omschrijving || 'Geen beschrijving beschikbaar'}
                                    </Typography>
                                </Box>
                            )}
                        </Stack>
                    </CardContent>
                </Card>

                {selectedVerdieping && (
                    <Paper 
                        elevation={3}
                        sx={{ 
                            p: { xs: 2, sm: 3 },
                            backgroundColor: '#fafafa'
                        }}
                    >
                        <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                            {selectedVerdieping.naam} - Bovenaanzicht
                        </Typography>
                        
                        <Box
                            sx={{
                                position: 'relative',
                                width: '100%',
                                maxWidth: selectedVerdieping.width,
                                height: { xs: Math.min(selectedVerdieping.height * 0.6, 400), sm: Math.min(selectedVerdieping.height * 0.8, 500), md: Math.min(selectedVerdieping.height, 600) },
                                mx: 'auto',
                                mt: 2,
                                backgroundColor: '#e0e0e0',
                                border: { xs: '2px solid', sm: '3px solid' },
                                borderColor: 'primary.main',
                                borderRadius: { xs: 1, sm: 2 },
                                overflow: 'hidden',
                                boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)'
                            }}
                        >
                            {kamers?.map(k => (
                                <KamerFloorplanView key={k.id} kamerId={k.id} kamer={k} onControlClick={handleControlClick} />
                            ))}
                            
                            {(!kamers || kamers.length === 0) && (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: '100%'
                                    }}
                                >
                                    <Typography variant="h6" color="text.secondary">
                                        Geen kamers op deze verdieping
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        <Box sx={{ mt: { xs: 2, sm: 3 }, p: { xs: 1.5, sm: 2 }, bgcolor: 'background.paper', borderRadius: 1 }}>
                            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold', mb: { xs: 1, sm: 2 }, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                Legenda - Visuele Staten
                            </Typography>
                            <Box sx={{ display: 'flex', gap: { xs: 2, sm: 3 }, flexWrap: 'wrap' }}>
                                <Box>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                        💡 Licht
                                    </Typography>
                                    <Stack spacing={0.5}>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <LightbulbIcon sx={{ color: '#9E9E9E', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Uit (grijs)</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <LightbulbIcon sx={{ color: 'rgba(255, 193, 7, 0.5)', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Aan - laag</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <LightbulbIcon sx={{ color: 'rgba(255, 193, 7, 1)', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Aan - helder</Typography>
                                        </Stack>
                                    </Stack>
                                </Box>
                                
                                <Box>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                        🌡️ Verwarming
                                    </Typography>
                                    <Stack spacing={0.5}>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <ThermostatIcon sx={{ color: '#2196F3', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Koud (10-15°C)</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <ThermostatIcon sx={{ color: '#4CAF50', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Comfortabel (18-21°C)</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <ThermostatIcon sx={{ color: '#F44336', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Warm (24-30°C)</Typography>
                                        </Stack>
                                    </Stack>
                                </Box>
                                
                                <Box>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                        🚪 Deurslot
                                    </Typography>
                                    <Stack spacing={0.5}>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <LockOpenIcon sx={{ color: '#8BC34A', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Open (groen)</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <LockIcon sx={{ color: '#607D8B', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Op slot (grijs)</Typography>
                                        </Stack>
                                    </Stack>
                                </Box>
                                
                                <Box>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                        🔊 Audio
                                    </Typography>
                                    <Stack spacing={0.5}>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <VolumeOffIcon sx={{ color: '#9E9E9E', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Uit (grijs)</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <VolumeMuteIcon sx={{ color: '#9C27B0', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Zacht (1-4)</Typography>
                                        </Stack>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <VolumeUpIcon sx={{ color: '#7B1FA2', fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                                            <Typography variant="caption" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Luid (10+)</Typography>
                                        </Stack>
                                    </Stack>
                                </Box>
                            </Box>
                        </Box>
                    </Paper>
                )}
            </Stack>
            
            <ControlInteractionDialog
                open={selectedControl !== null}
                control={selectedControl}
                onClose={() => setSelectedControl(null)}
            />
        </Box>
    )
}
