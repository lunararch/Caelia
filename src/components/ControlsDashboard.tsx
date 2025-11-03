import { useState } from 'react'
import {
    Box,
    Card,
    CardContent,
    Typography,
    IconButton,
    Chip,
    Alert,
} from '@mui/material'
import {
    Star as StarIcon,
    StarBorder as StarBorderIcon,
    LightMode as LightIcon,
    LightModeOutlined as LightOutlinedIcon,
    Thermostat as ThermostatIcon,
    Lock as LockIcon,
    LockOpen as LockOpenIcon,
    VolumeUp as AudioIcon,
    VolumeOff as VolumeOffIcon,
    VolumeMute as VolumeMuteIcon,
} from '@mui/icons-material'
import { useControls, useUpdateControl } from '../hooks/useControls'
import { useKamers } from '../hooks/useKamers'
import { useVerdiepingen } from '../hooks/useVerdiepingen'
import type { Control, ControlType, ControlValue } from '../model/control'
import { ControlFilters } from './ControlFilters'
import { ControlInteraction } from './ControlInteraction'

export default function ControlsDashboard() {
    const { controls = [] } = useControls()
    const { updateControl } = useUpdateControl()
    const { kamers = [] } = useKamers()
    const { verdiepingen = [] } = useVerdiepingen()

    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState<ControlType | 'all'>('all')
    const [filterKamer, setFilterKamer] = useState<string>('all')
    const [filterVerdieping, setFilterVerdieping] = useState<string>('all')
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
    const [favorites, setFavorites] = useState<Set<string>>(() => {
        const saved = localStorage.getItem('control-favorites')
        return saved ? new Set(JSON.parse(saved)) : new Set()
    })

    const toggleFavorite = (controlId: string) => {
        setFavorites(prev => {
            const newFavorites = new Set(prev)
            if (newFavorites.has(controlId)) {
                newFavorites.delete(controlId)
            } else {
                newFavorites.add(controlId)
            }
            localStorage.setItem('control-favorites', JSON.stringify([...newFavorites]))
            return newFavorites
        })
    }

    const getFilteredControls = () => {
        let result = controls

        if (searchQuery) {
            result = result.filter(c =>
                c.naam.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.omschrijving?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.upc.includes(searchQuery)
            )
        }

        if (filterType !== 'all') {
            result = result.filter(c => c.type === filterType)
        }

        if (filterKamer !== 'all') {
            result = result.filter(c => c.kamerId === filterKamer)
        }

        if (filterVerdieping !== 'all') {
            const kamersInVerdieping = kamers.filter(k => k.verdiepingId === filterVerdieping).map(k => k.id)
            result = result.filter(c => kamersInVerdieping.includes(c.kamerId))
        }

        if (showFavoritesOnly) {
            result = result.filter(c => favorites.has(c.id))
        }

        return result
    }

    const filteredControls = getFilteredControls()

    const getKamerName = (kamerId: string) => {
        return kamers.find(k => k.id === kamerId)?.naam || 'Onbekend'
    }

    const getVerdiepingName = (kamerId: string) => {
        const kamer = kamers.find(k => k.id === kamerId)
        if (!kamer) return 'Onbekend'
        return verdiepingen.find(v => v.id === kamer.verdiepingId)?.naam || 'Onbekend'
    }

    const getControlIcon = (control: Control) => {
        switch (control.type) {
            case 'licht': {
                const value = control.waarde as { on_off: string; brightness: number }
                return value.on_off === 'on' ? <LightIcon /> : <LightOutlinedIcon />
            }
            case 'verwarming': return <ThermostatIcon />
            case 'deurslot': {
                const value = control.waarde as { locked: boolean }
                return value.locked ? <LockIcon /> : <LockOpenIcon />
            }
            case 'audio': {
                const value = control.waarde as { volume: number; playlist: string }
                if (value.volume === 0) return <VolumeOffIcon />
                if (value.volume < 5) return <VolumeMuteIcon />
                return <AudioIcon />
            }
        }
    }

    const getControlColor = (control: Control) => {
        switch (control.type) {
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

    const handleControlUpdate = (control: Control, value: ControlValue) => {
        updateControl({ ...control, waarde: value })
    }

    return (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h4" sx={{ mb: { xs: 2, sm: 3 }, fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
                Mijn Controls
            </Typography>

            <ControlFilters
                searchQuery={searchQuery}
                filterType={filterType}
                filterKamer={filterKamer}
                filterVerdieping={filterVerdieping}
                showFavoritesOnly={showFavoritesOnly}
                kamers={kamers}
                verdiepingen={verdiepingen}
                onSearchChange={setSearchQuery}
                onTypeChange={setFilterType}
                onKamerChange={setFilterKamer}
                onVerdiepingChange={setFilterVerdieping}
                onFavoritesToggle={setShowFavoritesOnly}
            />

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                {filteredControls.length} control{filteredControls.length !== 1 ? 's' : ''} gevonden
            </Typography>

            {filteredControls.length === 0 ? (
                <Alert severity="info" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Geen controls gevonden. Probeer een andere zoekterm of filter.
                </Alert>
            ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: { xs: 1.5, sm: 2 } }}>
                    {filteredControls.map(control => (
                        <Box key={control.id}>
                            <Card sx={{
                                width: '100%',
                                border: favorites.has(control.id) ? '2px solid gold' : undefined
                            }}>
                                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                                <Box sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    gap: { xs: 1.5, sm: 2 },
                                    alignItems: { xs: 'stretch', sm: 'flex-start' }
                                }}>
                                    <Box sx={{
                                        display: 'flex',
                                        gap: 2,
                                        alignItems: 'center'
                                    }}>
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: { xs: 36, sm: 40 },
                                            height: { xs: 36, sm: 40 },
                                            borderRadius: '50%',
                                            bgcolor: getControlColor(control),
                                            color: 'white',
                                            flexShrink: 0
                                        }}>
                                            {getControlIcon(control)}
                                        </Box>

                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                                                    {control.naam}
                                                </Typography>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => toggleFavorite(control.id)}
                                                    sx={{
                                                        color: favorites.has(control.id) ? 'gold' : 'action.disabled',
                                                        width: { xs: 32, sm: 40 },
                                                        height: { xs: 32, sm: 40 }
                                                    }}
                                                >
                                                    {favorites.has(control.id) ? <StarIcon fontSize="small" /> : <StarBorderIcon fontSize="small" />}
                                                </IconButton>
                                            </Box>

                                            <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                                                <Chip label={control.type} size="small" color="primary" variant="outlined" sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} />
                                                <Chip label={getKamerName(control.kamerId)} size="small" variant="outlined" sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} />
                                                <Chip label={getVerdiepingName(control.kamerId)} size="small" variant="outlined" sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} />
                                            </Box>

                                            {control.omschrijving && (
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                                    {control.omschrijving}
                                                </Typography>
                                            )}

                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                                UPC: {control.upc}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        width: { xs: '100%', sm: 'auto' },
                                        minWidth: { xs: 'auto', sm: 250 },
                                        mt: { xs: 1, sm: 0 },
                                        pl: { xs: 0, sm: 0 }
                                    }}>
                                        <ControlInteraction control={control} onUpdate={handleControlUpdate} />
                                    </Box>
                                </Box>
                                </CardContent>
                            </Card>
                        </Box>
                    ))}
                </Box>
            )}
        </Box>
    )
}
