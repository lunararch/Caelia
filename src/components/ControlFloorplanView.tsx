import { Box, Chip, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import { getControlIcon, getControlColor } from './ControlCard'
import type { Control, ControlType } from '../model/control.ts'

interface ControlFloorplanViewProps {
    controls: Control[]
    kamerWidth: number
    kamerHeight: number
    filterType: ControlType | null
    onControlClick: (control: Control, e: React.MouseEvent) => void
    onFloorplanClick: (e: React.MouseEvent<HTMLDivElement>) => void
}

const controlTypes: { value: ControlType; label: string; icon: React.ReactElement }[] = [
    { value: 'licht', label: 'Licht', icon: getControlIcon('licht') },
    { value: 'verwarming', label: 'Verwarming', icon: getControlIcon('verwarming') },
    { value: 'deurslot', label: 'Deurslot', icon: getControlIcon('deurslot') },
    { value: 'audio', label: 'Audio', icon: getControlIcon('audio') },
]

export function ControlFloorplanView({ 
    controls, 
    kamerWidth, 
    kamerHeight, 
    filterType,
    onControlClick,
    onFloorplanClick 
}: ControlFloorplanViewProps) {
    const filteredControls = controls.filter(c => !filterType || c.type === filterType)

    return (
        <Box>
            <Typography variant="subtitle1" gutterBottom color="text.secondary" sx={{ mb: 2, fontSize: { xs: '0.9rem', sm: '1rem' }, px: { xs: 1, sm: 0 } }}>
                Klik op de plattegrond om een nieuwe control toe te voegen, of klik op een icoon om deze te bewerken
            </Typography>
            <Paper 
                elevation={1}
                onClick={onFloorplanClick}
                sx={{ 
                    position: 'relative',
                    width: '100%',
                    maxWidth: kamerWidth,
                    height: { xs: Math.min(kamerHeight * 0.7, 300), sm: Math.min(kamerHeight * 0.85, 350), md: Math.min(kamerHeight, 400) },
                    mx: 'auto',
                    backgroundColor: '#f5f5f5',
                    border: { xs: '1px solid', sm: '2px solid' },
                    borderColor: 'primary.main',
                    overflow: 'hidden',
                    cursor: 'crosshair'
                }}
            >
                {filteredControls.map(c => (
                    <Tooltip key={c.id} title={c.naam} arrow>
                        <IconButton
                            onClick={(e) => onControlClick(c, e)}
                            size="small"
                            sx={{
                                position: 'absolute',
                                left: `${(c.x / kamerWidth) * 100}%`,
                                top: `${(c.y / kamerHeight) * 100}%`,
                                transform: 'translate(-50%, -50%)',
                                backgroundColor: 'white',
                                color: getControlColor(c.type),
                                border: { xs: '1px solid', sm: '2px solid' },
                                borderColor: getControlColor(c.type),
                                width: { xs: 28, sm: 32, md: 40 },
                                height: { xs: 28, sm: 32, md: 40 },
                                '& svg': {
                                    fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' }
                                },
                                '&:hover': {
                                    backgroundColor: getControlColor(c.type),
                                    color: 'white',
                                    transform: 'translate(-50%, -50%) scale(1.2)',
                                }
                            }}
                        >
                            {getControlIcon(c.type)}
                        </IconButton>
                    </Tooltip>
                ))}
            </Paper>
        </Box>
    )
}

interface ControlTypeFilterProps {
    filterType: ControlType | null
    onFilterChange: (type: ControlType | null) => void
}

export function ControlTypeFilter({ filterType, onFilterChange }: ControlTypeFilterProps) {
    return (
        <Box sx={{ mt: 2, display: 'flex', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Chip
                label="Alle"
                onClick={() => onFilterChange(null)}
                color={filterType === null ? 'primary' : 'default'}
                variant={filterType === null ? 'filled' : 'outlined'}
                size="small"
                sx={{ fontSize: { xs: '0.75rem', sm: '0.8125rem' } }}
            />
            {controlTypes.map(ct => (
                <Chip
                    key={ct.value}
                    icon={<Box sx={{ display: 'flex', color: getControlColor(ct.value), fontSize: { xs: '0.9rem', sm: '1rem' } }}>{ct.icon}</Box>}
                    label={ct.label}
                    onClick={() => onFilterChange(ct.value)}
                    size="small"
                    color={filterType === ct.value ? 'primary' : 'default'}
                    variant={filterType === ct.value ? 'filled' : 'outlined'}
                    sx={{
                        fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                        borderColor: filterType === ct.value ? getControlColor(ct.value) : undefined,
                        '&:hover': {
                            backgroundColor: filterType === ct.value 
                                ? undefined 
                                : `${getControlColor(ct.value)}20`
                        }
                    }}
                />
            ))}
        </Box>
    )
}
