import {
    Box,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Switch,
    Chip,
    Typography,
    InputAdornment,
    Card,
    CardContent
} from '@mui/material'
import type { SelectChangeEvent } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import FilterListIcon from '@mui/icons-material/FilterList'
import type { ControlType } from '../model/control'
import type { Kamer } from '../model/kamer'
import type { Verdieping } from '../model/verdieping'

interface ControlFiltersProps {
    searchQuery: string
    filterType: ControlType | 'all'
    filterKamer: string
    filterVerdieping: string
    showFavoritesOnly: boolean
    kamers: Kamer[] | undefined
    verdiepingen: Verdieping[] | undefined
    onSearchChange: (query: string) => void
    onTypeChange: (type: ControlType | 'all') => void
    onKamerChange: (kamerId: string) => void
    onVerdiepingChange: (verdiepingId: string) => void
    onFavoritesToggle: (show: boolean) => void
}

export function ControlFilters({
    searchQuery,
    filterType,
    filterKamer,
    filterVerdieping,
    showFavoritesOnly,
    kamers,
    verdiepingen,
    onSearchChange,
    onTypeChange,
    onKamerChange,
    onVerdiepingChange,
    onFavoritesToggle
}: ControlFiltersProps) {
    const hasActiveFilters = searchQuery || filterType !== 'all' || filterKamer !== 'all' || filterVerdieping !== 'all' || showFavoritesOnly

    return (
        <Card sx={{ mb: { xs: 2, sm: 3 } }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Zoeken op naam, omschrijving of UPC code..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            '& .MuiInputBase-input': {
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                            }
                        }}
                    />

                    <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 }, flex: { xs: '1 1 100%', sm: '0 0 auto' } }}>
                            <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Type</InputLabel>
                            <Select
                                value={filterType}
                                label="Type"
                                onChange={(e: SelectChangeEvent) => onTypeChange(e.target.value as ControlType | 'all')}
                                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                            >
                                <MenuItem value="all">Alle types</MenuItem>
                                <MenuItem value="licht">Licht</MenuItem>
                                <MenuItem value="verwarming">Verwarming</MenuItem>
                                <MenuItem value="deurslot">Deurslot</MenuItem>
                                <MenuItem value="audio">Audio</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 }, flex: { xs: '1 1 100%', sm: '0 0 auto' } }}>
                            <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Verdieping</InputLabel>
                            <Select
                                value={filterVerdieping}
                                label="Verdieping"
                                onChange={(e: SelectChangeEvent) => onVerdiepingChange(e.target.value)}
                                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                            >
                                <MenuItem value="all">Alle verdiepingen</MenuItem>
                                {verdiepingen?.map(v => (
                                    <MenuItem key={v.id} value={v.id}>{v.naam}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 }, flex: { xs: '1 1 100%', sm: '0 0 auto' } }}>
                            <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Kamer</InputLabel>
                            <Select
                                value={filterKamer}
                                label="Kamer"
                                onChange={(e: SelectChangeEvent) => onKamerChange(e.target.value)}
                                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                            >
                                <MenuItem value="all">Alle kamers</MenuItem>
                                {kamers?.map(k => (
                                    <MenuItem key={k.id} value={k.id}>{k.naam}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={showFavoritesOnly}
                                    onChange={(e) => onFavoritesToggle(e.target.checked)}
                                    icon={<StarBorderIcon sx={{ color: 'text.secondary' }} />}
                                    checkedIcon={<StarIcon sx={{ color: 'warning.main' }} />}
                                />
                            }
                            label="favorieten"
                            sx={{
                                ml: { xs: 0, sm: 'auto' },
                                width: { xs: '100%', sm: 'auto' },
                                '& .MuiFormControlLabel-label': {
                                    fontSize: { xs: '0.875rem', sm: '1rem' }
                                }
                            }}
                        />
                    </Box>

                    {hasActiveFilters && (
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                            <FilterListIcon fontSize="small" color="action" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }} />
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                Actieve filters:
                            </Typography>
                            {searchQuery && (
                                <Chip 
                                    label={`Zoeken: "${searchQuery}"`} 
                                    size="small" 
                                    onDelete={() => onSearchChange('')} 
                                    sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} 
                                />
                            )}
                            {filterType !== 'all' && (
                                <Chip 
                                    label={`Type: ${filterType}`} 
                                    size="small" 
                                    onDelete={() => onTypeChange('all')} 
                                    sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} 
                                />
                            )}
                            {filterVerdieping !== 'all' && (
                                <Chip 
                                    label={`Verdieping: ${verdiepingen?.find(v => v.id === filterVerdieping)?.naam}`} 
                                    size="small" 
                                    onDelete={() => onVerdiepingChange('all')} 
                                    sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} 
                                />
                            )}
                            {filterKamer !== 'all' && (
                                <Chip 
                                    label={`Kamer: ${kamers?.find(k => k.id === filterKamer)?.naam}`} 
                                    size="small" 
                                    onDelete={() => onKamerChange('all')} 
                                    sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} 
                                />
                            )}
                            {showFavoritesOnly && (
                                <Chip 
                                    label="Favorieten" 
                                    size="small" 
                                    onDelete={() => onFavoritesToggle(false)} 
                                    sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} 
                                />
                            )}
                        </Box>
                    )}
                </Box>
            </CardContent>
        </Card>
    )
}
