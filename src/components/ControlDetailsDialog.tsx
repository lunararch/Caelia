import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, Typography } from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { getControlIcon, getControlColor } from './ControlCard'
import type { Control } from '../model/control.ts'

interface ControlDetailsDialogProps {
    open: boolean
    control: Control | null
    onClose: () => void
    onEdit: (control: Control) => void
    onDelete: (id: string) => void
}

export function ControlDetailsDialog({ open, control, onClose, onEdit, onDelete }: ControlDetailsDialogProps) {
    if (!control) return null

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Box sx={{ color: getControlColor(control.type), display: 'flex' }}>
                        {getControlIcon(control.type)}
                    </Box>
                    <Typography variant="h6">{control.naam}</Typography>
                </Stack>
            </DialogTitle>
            <Divider />
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">Type</Typography>
                        <Chip 
                            label={control.type} 
                            sx={{ 
                                mt: 0.5,
                                backgroundColor: getControlColor(control.type),
                                color: 'white'
                            }} 
                        />
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">UPC Code</Typography>
                        <Typography variant="body1">{control.upc}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">Positie</Typography>
                        <Typography variant="body1">X: {control.x}, Y: {control.y}</Typography>
                    </Box>
                    
                    <Divider />
                    
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>Standaardwaarden</Typography>
                        {control.type === 'licht' && (
                            <Stack spacing={1}>
                                <Typography variant="body2">
                                    Status: {(control.defaultWaarde as { on_off: string; brightness: number }).on_off === 'on' ? '🟢 Aan' : '⚫ Uit'}
                                </Typography>
                                <Typography variant="body2">
                                    Helderheid: {(control.defaultWaarde as { on_off: string; brightness: number }).brightness}%
                                </Typography>
                            </Stack>
                        )}
                        {control.type === 'verwarming' && (
                            <Typography variant="body2">
                                Temperatuur: {(control.defaultWaarde as { temperature: number }).temperature}°C
                            </Typography>
                        )}
                        {control.type === 'deurslot' && (
                            <Typography variant="body2">
                                Status: {(control.defaultWaarde as { locked: boolean }).locked ? '🔒 Op slot' : '🔓 Open'}
                            </Typography>
                        )}
                        {control.type === 'audio' && (
                            <Stack spacing={1}>
                                <Typography variant="body2">
                                    Volume: {(control.defaultWaarde as { volume: number; playlist: string }).volume}/20
                                </Typography>
                                <Typography variant="body2">
                                    Playlist: {(control.defaultWaarde as { volume: number; playlist: string }).playlist}
                                </Typography>
                            </Stack>
                        )}
                    </Box>
                    
                    {control.omschrijving && (
                        <>
                            <Divider />
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Omschrijving</Typography>
                                <Typography variant="body1">{control.omschrijving}</Typography>
                            </Box>
                        </>
                    )}
                </Stack>
            </DialogContent>
            <Divider />
            <DialogActions sx={{ p: 2 }}>
                <Button
                    startIcon={<DeleteIcon />}
                    color="error"
                    onClick={() => onDelete(control.id)}
                >
                    Verwijderen
                </Button>
                <Button
                    startIcon={<EditIcon />}
                    variant="contained"
                    onClick={() => onEdit(control)}
                >
                    Bewerken
                </Button>
            </DialogActions>
        </Dialog>
    )
}
