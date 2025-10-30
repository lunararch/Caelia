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
import ThermostatIcon from '@mui/icons-material/Thermostat'
import LockIcon from '@mui/icons-material/Lock'
import VolumeUpIcon from '@mui/icons-material/VolumeUp'
import type { ControlType, Control } from '../model/control.ts'
import { ControlInteractionDialog } from '../components/ControlInteractionDialog.tsx'
import { useUser } from '../context/UserContext.ts'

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

function KamerFloorplanView({ kamerId, kamer, onControlClick }: { kamerId: string, kamer: any, onControlClick: (control: Control) => void }) {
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
                border: '2px solid',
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
                    top: 4,
                    left: 4,
                    fontWeight: 'bold',
                    fontSize: '0.7rem',
                    backgroundColor: 'primary.main',
                    color: 'white',
                    px: 1,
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
                            color: getControlColor(c.type),
                            border: '2px solid',
                            borderColor: getControlColor(c.type),
                            width: 32,
                            height: 32,
                            '&:hover': {
                                backgroundColor: getControlColor(c.type),
                                color: 'white',
                                transform: 'translate(-50%, -50%) scale(1.3)',
                            }
                        }}
                    >
                        {getControlIcon(c.type)}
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

    // Set default selection to first floor if not set
    if (verdiepingen.length > 0 && !selectedVerdiepingId) {
        setSelectedVerdiepingId(verdiepingen[0].id)
    }
    
    const handleControlClick = (control: Control) => {
        // Only allow interaction for regular users
        if (user?.role === 'gebruiker') {
            setSelectedControl(control)
        }
    }

    return (
        <Box sx={{ py: 3 }}>
            <Stack spacing={3}>
                <Card elevation={3}>
                    <CardContent>
                        <Stack spacing={2}>
                            <Typography variant="h4" component="h1" gutterBottom>
                                Plattegrond Weergave
                            </Typography>
                            
                            <FormControl fullWidth>
                                <InputLabel>Selecteer Verdieping</InputLabel>
                                <Select
                                    value={selectedVerdiepingId}
                                    label="Selecteer Verdieping"
                                    onChange={e => setSelectedVerdiepingId(e.target.value)}
                                >
                                    {verdiepingen?.map(v => (
                                        <MenuItem key={v.id} value={v.id}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Typography>{v.naam}</Typography>
                                                <Chip 
                                                    label={`${v.width} × ${v.height}`} 
                                                    size="small" 
                                                    variant="outlined"
                                                />
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {selectedVerdieping && (
                                <Box>
                                    <Typography variant="body2" color="text.secondary">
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
                            p: 3,
                            backgroundColor: '#fafafa'
                        }}
                    >
                        <Typography variant="h6" gutterBottom>
                            {selectedVerdieping.naam} - Bovenaanzicht
                        </Typography>
                        
                        <Box
                            sx={{
                                position: 'relative',
                                width: '100%',
                                maxWidth: selectedVerdieping.width,
                                height: Math.min(selectedVerdieping.height, 600),
                                mx: 'auto',
                                mt: 2,
                                backgroundColor: '#e0e0e0',
                                border: '3px solid',
                                borderColor: 'primary.main',
                                borderRadius: 2,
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

                        <Box sx={{ mt: 2, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Box sx={{ color: '#FFC107', display: 'flex' }}>
                                    <LightbulbIcon />
                                </Box>
                                <Typography variant="caption">Licht</Typography>
                            </Stack>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Box sx={{ color: '#FF5722', display: 'flex' }}>
                                    <ThermostatIcon />
                                </Box>
                                <Typography variant="caption">Verwarming</Typography>
                            </Stack>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Box sx={{ color: '#607D8B', display: 'flex' }}>
                                    <LockIcon />
                                </Box>
                                <Typography variant="caption">Deurslot</Typography>
                            </Stack>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Box sx={{ color: '#9C27B0', display: 'flex' }}>
                                    <VolumeUpIcon />
                                </Box>
                                <Typography variant="caption">Audio</Typography>
                            </Stack>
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
