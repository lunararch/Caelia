import { Box, FormControl, InputLabel, MenuItem, Select, Stack, Typography, Divider } from '@mui/material'
import type { ControlType, ControlValue } from '../model/control.ts'

interface ControlFormFieldsProps {
    controlType: ControlType
    defaultWaarde: ControlValue
    onDefaultWaardeChange: (value: ControlValue) => void
}

export function ControlFormFields({ controlType, defaultWaarde, onDefaultWaardeChange }: ControlFormFieldsProps) {
    return (
        <>
            <Divider />
            
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                Standaardwaarden
            </Typography>

            {/* Licht Controls */}
            {controlType === 'licht' && (
                <Stack spacing={2}>
                    <FormControl fullWidth>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={(defaultWaarde as { on_off: string; brightness: number }).on_off}
                            label="Status"
                            onChange={e => onDefaultWaardeChange({ 
                                ...(defaultWaarde as { on_off: string; brightness: number }), 
                                on_off: e.target.value 
                            })}
                        >
                            <MenuItem value="off">Uit</MenuItem>
                            <MenuItem value="on">Aan</MenuItem>
                        </Select>
                    </FormControl>
                    <Box>
                        <Typography variant="body2" gutterBottom>
                            Helderheid: {(defaultWaarde as { on_off: string; brightness: number }).brightness}%
                        </Typography>
                        <Box sx={{ px: 1 }}>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={(defaultWaarde as { on_off: string; brightness: number }).brightness}
                                onChange={e => onDefaultWaardeChange({ 
                                    ...(defaultWaarde as { on_off: string; brightness: number }), 
                                    brightness: Number(e.target.value) 
                                })}
                                style={{ width: '100%' }}
                            />
                        </Box>
                    </Box>
                </Stack>
            )}

            {/* Verwarming Controls */}
            {controlType === 'verwarming' && (
                <Box>
                    <Typography variant="body2" gutterBottom>
                        Temperatuur: {(defaultWaarde as { temperature: number }).temperature}°C
                    </Typography>
                    <Box sx={{ px: 1 }}>
                        <input
                            type="range"
                            min="10"
                            max="30"
                            value={(defaultWaarde as { temperature: number }).temperature}
                            onChange={e => onDefaultWaardeChange({ 
                                temperature: Number(e.target.value) 
                            })}
                            style={{ width: '100%' }}
                        />
                    </Box>
                </Box>
            )}

            {/* Deurslot Controls */}
            {controlType === 'deurslot' && (
                <FormControl fullWidth>
                    <InputLabel>Deurstatus</InputLabel>
                    <Select
                        value={(defaultWaarde as { locked: boolean }).locked ? 'locked' : 'unlocked'}
                        label="Deurstatus"
                        onChange={e => onDefaultWaardeChange({ 
                            locked: e.target.value === 'locked' 
                        })}
                    >
                        <MenuItem value="unlocked">Open</MenuItem>
                        <MenuItem value="locked">Op slot</MenuItem>
                    </Select>
                </FormControl>
            )}

            {/* Audio Controls */}
            {controlType === 'audio' && (
                <Stack spacing={2}>
                    <Box>
                        <Typography variant="body2" gutterBottom>
                            Volume: {(defaultWaarde as { volume: number; playlist: string }).volume}
                        </Typography>
                        <Box sx={{ px: 1 }}>
                            <input
                                type="range"
                                min="0"
                                max="20"
                                value={(defaultWaarde as { volume: number; playlist: string }).volume}
                                onChange={e => onDefaultWaardeChange({ 
                                    ...(defaultWaarde as { volume: number; playlist: string }), 
                                    volume: Number(e.target.value) 
                                })}
                                style={{ width: '100%' }}
                            />
                        </Box>
                    </Box>
                    <FormControl fullWidth>
                        <InputLabel>Playlist</InputLabel>
                        <Select
                            value={(defaultWaarde as { volume: number; playlist: string }).playlist}
                            label="Playlist"
                            onChange={e => onDefaultWaardeChange({ 
                                ...(defaultWaarde as { volume: number; playlist: string }), 
                                playlist: e.target.value 
                            })}
                        >
                            <MenuItem value="classic">Classic</MenuItem>
                            <MenuItem value="rock">Rock</MenuItem>
                            <MenuItem value="jazz">Jazz</MenuItem>
                            <MenuItem value="pop">Pop</MenuItem>
                            <MenuItem value="electronic">Electronic</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
            )}
        </>
    )
}
