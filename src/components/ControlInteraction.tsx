import { useState } from 'react'
import {
    Box,
    FormControlLabel,
    Switch,
    Slider,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material'
import type { Control, ControlValue } from '../model/control'

interface ControlInteractionProps {
    control: Control
    onUpdate: (control: Control, value: ControlValue) => void
}

export function ControlInteraction({ control, onUpdate }: ControlInteractionProps) {
    const [localSliderValues, setLocalSliderValues] = useState<Map<string, number>>(new Map())
    const { waarde, type } = control

    const handleControlUpdate = (value: ControlValue) => {
        onUpdate(control, value)
    }

    switch (type) {
        case 'licht': {
            const lightValue = waarde as { on_off: string; brightness: number }
            const sliderId = `${control.id}-brightness`
            const currentBrightness = localSliderValues.get(sliderId) ?? lightValue.brightness

            return (
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={lightValue.on_off === 'on'}
                                onChange={(e) => handleControlUpdate({
                                    ...lightValue,
                                    on_off: e.target.checked ? 'on' : 'off'
                                })}
                            />
                        }
                        label={lightValue.on_off === 'on' ? 'Aan' : 'Uit'}
                        sx={{
                            '& .MuiFormControlLabel-label': {
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                            }
                        }}
                    />
                    {lightValue.on_off === 'on' && (
                        <Box sx={{ px: { xs: 1, sm: 2 } }}>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8125rem' } }}>
                                Helderheid: {currentBrightness}%
                            </Typography>
                            <Slider
                                value={currentBrightness}
                                onChange={(_, value) => {
                                    setLocalSliderValues(prev => new Map(prev).set(sliderId, value as number))
                                }}
                                onChangeCommitted={(_, value) => {
                                    handleControlUpdate({
                                        ...lightValue,
                                        brightness: value as number
                                    })
                                    setLocalSliderValues(prev => {
                                        const newMap = new Map(prev)
                                        newMap.delete(sliderId)
                                        return newMap
                                    })
                                }}
                                min={0}
                                max={100}
                                valueLabelDisplay="auto"
                                size="small"
                            />
                        </Box>
                    )}
                </Box>
            )
        }

        case 'verwarming': {
            const tempValue = waarde as { temperature: number }
            const sliderId = `${control.id}-temperature`
            const currentTemp = localSliderValues.get(sliderId) ?? tempValue.temperature

            return (
                <Box sx={{ flex: 1, px: { xs: 1, sm: 2 } }}>
                    <Typography variant="body2" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                        Temperatuur: {currentTemp}°C
                    </Typography>
                    <Slider
                        value={currentTemp}
                        onChange={(_, value) => {
                            setLocalSliderValues(prev => new Map(prev).set(sliderId, value as number))
                        }}
                        onChangeCommitted={(_, value) => {
                            handleControlUpdate({
                                temperature: value as number
                            })
                            setLocalSliderValues(prev => {
                                const newMap = new Map(prev)
                                newMap.delete(sliderId)
                                return newMap
                            })
                        }}
                        min={10}
                        max={30}
                        valueLabelDisplay="auto"
                        valueLabelFormat={(value) => `${value}°C`}
                        marks={[
                            { value: 10, label: '10°' },
                            { value: 20, label: '20°' },
                            { value: 30, label: '30°' },
                        ]}
                        sx={{
                            '& .MuiSlider-markLabel': {
                                fontSize: { xs: '0.65rem', sm: '0.75rem' }
                            }
                        }}
                    />
                </Box>
            )
        }

        case 'deurslot': {
            const lockValue = waarde as { locked: boolean }
            return (
                <FormControlLabel
                    control={
                        <Switch
                            checked={lockValue.locked}
                            onChange={(e) => handleControlUpdate({
                                locked: e.target.checked
                            })}
                        />
                    }
                    label={lockValue.locked ? 'Op slot' : 'Open'}
                    sx={{
                        '& .MuiFormControlLabel-label': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                    }}
                />
            )
        }

        case 'audio': {
            const audioValue = waarde as { volume: number; playlist: string }
            const sliderId = `${control.id}-volume`
            const currentVolume = localSliderValues.get(sliderId) ?? audioValue.volume

            return (
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <FormControl size="small" fullWidth>
                        <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Playlist</InputLabel>
                        <Select
                            value={audioValue.playlist}
                            label="Playlist"
                            onChange={(e) => handleControlUpdate({
                                ...audioValue,
                                playlist: e.target.value
                            })}
                            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                        >
                            <MenuItem value="classic">Classic</MenuItem>
                            <MenuItem value="jazz">Jazz</MenuItem>
                            <MenuItem value="rock">Rock</MenuItem>
                            <MenuItem value="pop">Pop</MenuItem>
                            <MenuItem value="electronic">Electronic</MenuItem>
                        </Select>
                    </FormControl>
                    <Box sx={{ px: { xs: 1, sm: 2 } }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8125rem' } }}>
                            Volume: {currentVolume}
                        </Typography>
                        <Slider
                            value={currentVolume}
                            onChange={(_, value) => {
                                setLocalSliderValues(prev => new Map(prev).set(sliderId, value as number))
                            }}
                            onChangeCommitted={(_, value) => {
                                handleControlUpdate({
                                    ...audioValue,
                                    volume: value as number
                                })
                                setLocalSliderValues(prev => {
                                    const newMap = new Map(prev)
                                    newMap.delete(sliderId)
                                    return newMap
                                })
                            }}
                            min={0}
                            max={20}
                            valueLabelDisplay="auto"
                            size="small"
                        />
                    </Box>
                </Box>
            )
        }

        default:
            return null
    }
}
