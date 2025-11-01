import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button,
    TextField,
    Stack,
    Typography,
    List,
    ListItemButton,
    Checkbox,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Collapse,
    Divider,
    Box
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import type { Control, ControlValue } from '../model/control'
import type { Kamer } from '../model/kamer'
import type { SceneForm } from '../utils/sceneHelpers'
import { ControlFormFields } from './ControlFormFields'
import { getControlIcon, getControlColor } from './ControlCard'

interface SceneFormDialogProps {
    open: boolean
    editMode: boolean
    form: SceneForm
    kamers: Kamer[] | undefined
    controls: Control[] | undefined
    selectedControls: Set<string>
    controlValues: Map<string, ControlValue>
    expandedControls: Set<string>
    onClose: () => void
    onSave: () => void
    onFormChange: (form: SceneForm) => void
    onKamerToggle: (kamerId: string) => void
    onControlToggle: (controlId: string) => void
    onControlValueChange: (controlId: string, value: ControlValue) => void
    onExpandToggle: (controlId: string) => void
}

export function SceneFormDialog({
    open,
    editMode,
    form,
    kamers,
    controls,
    selectedControls,
    controlValues,
    expandedControls,
    onClose,
    onSave,
    onFormChange,
    onKamerToggle,
    onControlToggle,
    onControlValueChange,
    onExpandToggle
}: SceneFormDialogProps) {
    const availableControls = controls?.filter(c => form.kamerIds.includes(c.kamerId)) || []
    
    const isKamerSelected = (kamerId: string) => form.kamerIds.includes(kamerId)

    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            maxWidth="md" 
            fullWidth
            PaperProps={{
                sx: { maxHeight: { xs: '90vh', sm: '80vh' } }
            }}
        >
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                {editMode ? 'Scène Bewerken' : 'Nieuwe Scène'}
            </DialogTitle>
            <DialogContent>
                <Stack spacing={{ xs: 2, sm: 3 }} sx={{ mt: 1 }}>
                    <TextField
                        fullWidth
                        label="Naam"
                        value={form.naam}
                        onChange={(e) => onFormChange({ ...form, naam: e.target.value })}
                        required
                        size="small"
                        sx={{
                            '& .MuiInputBase-input': {
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                            }
                        }}
                    />
                    <TextField
                        fullWidth
                        label="Omschrijving"
                        value={form.omschrijving}
                        onChange={(e) => onFormChange({ ...form, omschrijving: e.target.value })}
                        multiline
                        rows={2}
                        size="small"
                        sx={{
                            '& .MuiInputBase-input': {
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                            }
                        }}
                    />
                    <TextField
                        fullWidth
                        label="Afbeelding URL (optioneel)"
                        value={form.image}
                        onChange={(e) => onFormChange({ ...form, image: e.target.value })}
                        placeholder="https://..."
                        size="small"
                        sx={{
                            '& .MuiInputBase-input': {
                                fontSize: { xs: '0.875rem', sm: '1rem' }
                            }
                        }}
                    />

                    <Divider />

                    <Box>
                        <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            Selecteer Kamers *
                        </Typography>
                        <List dense sx={{ maxHeight: 200, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
                            {kamers?.map(kamer => (
                                <ListItemButton 
                                    key={kamer.id}
                                    onClick={() => onKamerToggle(kamer.id)}
                                    sx={{ py: { xs: 0.5, sm: 1 } }}
                                >
                                    <Checkbox 
                                        checked={isKamerSelected(kamer.id)} 
                                        edge="start"
                                        size="small"
                                    />
                                    <ListItemText 
                                        primary={kamer.naam}
                                        primaryTypographyProps={{
                                            fontSize: { xs: '0.875rem', sm: '1rem' }
                                        }}
                                    />
                                </ListItemButton>
                            ))}
                        </List>
                    </Box>

                    <Divider />

                    <Box>
                        <Typography variant="subtitle1" gutterBottom sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            Configureer Controls *
                        </Typography>
                        {form.kamerIds.length === 0 ? (
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                Selecteer eerst één of meerdere kamers
                            </Typography>
                        ) : availableControls.length === 0 ? (
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                Geen controls beschikbaar in geselecteerde kamers
                            </Typography>
                        ) : (
                            <List dense sx={{ maxHeight: 300, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
                                {availableControls.map(control => {
                                    const isSelected = selectedControls.has(control.id)
                                    const isExpanded = expandedControls.has(control.id)
                                    const currentValue = controlValues.get(control.id)

                                    return (
                                        <Box key={control.id}>
                                            <ListItemButton
                                                onClick={() => onControlToggle(control.id)}
                                                sx={{ py: { xs: 0.5, sm: 1 } }}
                                            >
                                                <Checkbox checked={isSelected} edge="start" size="small" />
                                                <Box
                                                    sx={{
                                                        width: { xs: 28, sm: 32 },
                                                        height: { xs: 28, sm: 32 },
                                                        borderRadius: '50%',
                                                        bgcolor: getControlColor(control.type),
                                                        color: 'white',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        mr: 1,
                                                        fontSize: { xs: '0.875rem', sm: '1rem' }
                                                    }}
                                                >
                                                    {getControlIcon(control.type)}
                                                </Box>
                                                <ListItemText
                                                    primary={control.naam}
                                                    secondary={control.type}
                                                    primaryTypographyProps={{
                                                        fontSize: { xs: '0.875rem', sm: '1rem' }
                                                    }}
                                                    secondaryTypographyProps={{
                                                        fontSize: { xs: '0.75rem', sm: '0.8125rem' }
                                                    }}
                                                />
                                                {isSelected && (
                                                    <ListItemSecondaryAction>
                                                        <IconButton
                                                            edge="end"
                                                            size="small"
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                onExpandToggle(control.id)
                                                            }}
                                                        >
                                                            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                                        </IconButton>
                                                    </ListItemSecondaryAction>
                                                )}
                                            </ListItemButton>
                                            {isSelected && (
                                                <Collapse in={isExpanded}>
                                                    <Box sx={{ pl: { xs: 6, sm: 7 }, pr: 2, pb: 2 }}>
                                                        <ControlFormFields
                                                            controlType={control.type}
                                                            defaultWaarde={currentValue || control.defaultWaarde}
                                                            onDefaultWaardeChange={(value: ControlValue) => onControlValueChange(control.id, value)}
                                                        />
                                                    </Box>
                                                </Collapse>
                                            )}
                                        </Box>
                                    )
                                })}
                            </List>
                        )}
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
                <Button onClick={onClose} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Annuleren
                </Button>
                <Button
                    variant="contained"
                    onClick={onSave}
                    disabled={!form.naam || form.kamerIds.length === 0 || selectedControls.size === 0}
                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                    {editMode ? 'Opslaan' : 'Toevoegen'}
                </Button>
            </DialogActions>
        </Dialog>
    )
}
