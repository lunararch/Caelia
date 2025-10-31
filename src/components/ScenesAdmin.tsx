import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useScenes, useAddScene, useUpdateScene, useDeleteScene } from '../hooks/useScenes.ts'
import { useControls } from '../hooks/useControls.ts'
import { useKamers } from '../hooks/useKamers.ts'
import { useTimeslots } from '../hooks/useTimeslots.ts'
import { useTimeslotPolling } from '../hooks/useTimeslotPolling.ts'
import { activateScene } from '../services/sceneActivationService.ts'
import type { Scene, SceneControl } from '../model/scene.ts'
import type { Control, ControlValue } from '../model/control.ts'
import {
    Box,
    Button,
    Card,
    CardContent,
    CardMedia,
    CardActions,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
    Typography,
    Alert,
    Divider,
    Fab,
    CircularProgress,
    Chip,
    Snackbar,
    Avatar,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Checkbox,
    Paper,
    Collapse,
    FormControl
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ScheduleIcon from '@mui/icons-material/Schedule'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { getControlIcon, getControlColor } from './ControlCard'
import { ControlFormFields } from './ControlFormFields'

type SceneForm = Omit<Scene, 'id'>

export default function ScenesAdmin() {
    const queryClient = useQueryClient()
    const { scenes, isLoading, isError } = useScenes()
    const { controls } = useControls()
    const { kamers } = useKamers()
    const { timeslots } = useTimeslots()
    const { activeSceneId } = useTimeslotPolling()
    const { addScene } = useAddScene()
    const { updateScene } = useUpdateScene()
    const { deleteScene } = useDeleteScene()

    const [form, setForm] = useState<SceneForm>({
        naam: '',
        kamerIds: [],
        controls: [],
        image: '',
        omschrijving: ''
    })
    const [editId, setEditId] = useState<string | null>(null)
    const [formDialogOpen, setFormDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [sceneToDelete, setSceneToDelete] = useState<Scene | null>(null)
    const [selectedControls, setSelectedControls] = useState<Set<string>>(new Set())
    const [controlValues, setControlValues] = useState<Map<string, ControlValue>>(new Map())
    const [expandedControls, setExpandedControls] = useState<Set<string>>(new Set())
    const [activatingSceneId, setActivatingSceneId] = useState<string | null>(null)
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success'
    })

    const handleActivateScene = async (scene: Scene) => {
        setActivatingSceneId(scene.id)
        try {
            await activateScene(scene)
            // Invalidate controls query to refresh the UI with updated values
            await queryClient.invalidateQueries({ queryKey: ['controls'] })
            setSnackbar({
                open: true,
                message: `Scène "${scene.naam}" succesvol geactiveerd!`,
                severity: 'success'
            })
        } catch (error) {
            console.error('Failed to activate scene:', error)
            setSnackbar({
                open: true,
                message: `Fout bij activeren van scène "${scene.naam}". Controleer of alle controls geldig zijn.`,
                severity: 'error'
            })
        } finally {
            setActivatingSceneId(null)
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        
        const sceneControls: SceneControl[] = Array.from(selectedControls).map(controlId => ({
            controlId,
            waarde: controlValues.get(controlId) || controls?.find(c => c.id === controlId)?.defaultWaarde!
        }))

        const sceneData = {
            ...form,
            controls: sceneControls,
            isGlobal: true  // Admin-created scenes are always global
        }
        
        if (editId) {
            updateScene({ id: editId, ...sceneData })
            setEditId(null)
        } else {
            addScene(sceneData)
        }
        resetForm()
        setFormDialogOpen(false)
    }

    const resetForm = () => {
        setForm({
            naam: '',
            kamerIds: [],
            controls: [],
            image: '',
            omschrijving: ''
        })
        setSelectedControls(new Set())
        setControlValues(new Map())
        setExpandedControls(new Set())
        setEditId(null)
    }

    const handleEdit = (scene: Scene) => {
        setForm({
            naam: scene.naam,
            kamerIds: scene.kamerIds,
            controls: scene.controls,
            image: scene.image || '',
            omschrijving: scene.omschrijving || ''
        })
        
        const selected = new Set(scene.controls.map(sc => sc.controlId))
        const values = new Map(scene.controls.map(sc => [sc.controlId, sc.waarde]))
        
        setSelectedControls(selected)
        setControlValues(values)
        setEditId(scene.id)
        setFormDialogOpen(true)
    }

    const handleDeleteClick = (scene: Scene) => {
        setSceneToDelete(scene)
        setDeleteDialogOpen(true)
    }

    const handleDeleteConfirm = () => {
        if (sceneToDelete) {
            deleteScene(sceneToDelete.id)
            setDeleteDialogOpen(false)
            setSceneToDelete(null)
        }
    }

    const openAddDialog = () => {
        resetForm()
        setFormDialogOpen(true)
    }

    const handleControlToggle = (controlId: string) => {
        const newSelected = new Set(selectedControls)
        if (newSelected.has(controlId)) {
            newSelected.delete(controlId)
            const newValues = new Map(controlValues)
            newValues.delete(controlId)
            setControlValues(newValues)
        } else {
            newSelected.add(controlId)
            const control = controls?.find(c => c.id === controlId)
            if (control) {
                const newValues = new Map(controlValues)
                newValues.set(controlId, control.defaultWaarde)
                setControlValues(newValues)
            }
        }
        setSelectedControls(newSelected)
    }

    const handleControlValueChange = (controlId: string, value: ControlValue) => {
        const newValues = new Map(controlValues)
        newValues.set(controlId, value)
        setControlValues(newValues)
    }

    const toggleExpandControl = (controlId: string) => {
        const newExpanded = new Set(expandedControls)
        if (newExpanded.has(controlId)) {
            newExpanded.delete(controlId)
        } else {
            newExpanded.add(controlId)
        }
        setExpandedControls(newExpanded)
    }

    const getControl = (controlId: string): Control | undefined => {
        return controls?.find(c => c.id === controlId)
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Fout bij het laden van scènes</Alert>

    return (
        <Box>
            <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
                Globale Scènes Beheren
            </Typography>

            <Box sx={{ 
                display: 'grid', 
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, 
                gap: 3 
            }}>
                {scenes?.map(scene => {
                    const isActive = activeSceneId === scene.id
                    const invalidControls = scene.controls.filter(sc => !getControl(sc.controlId))
                    const hasInvalidControls = invalidControls.length > 0
                    
                    return (
                        <Card 
                            key={scene.id} 
                            elevation={3}
                            sx={{
                                border: isActive ? 3 : 0,
                                borderColor: isActive ? 'success.main' : 'transparent',
                                position: 'relative'
                            }}
                        >
                            {isActive && (
                                <Chip 
                                    label="ACTIEF VIA TIJDSLOT" 
                                    color="success" 
                                    size="small"
                                    sx={{ 
                                        position: 'absolute', 
                                        top: 8, 
                                        right: 8, 
                                        zIndex: 1,
                                        fontWeight: 'bold'
                                    }}
                                />
                            )}
                            {scene.image ? (
                            <CardMedia
                                component="img"
                                height="200"
                                image={scene.image}
                                alt={scene.naam}
                            />
                        ) : (
                            <Box 
                                sx={{ 
                                    height: 200, 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    bgcolor: 'primary.light',
                                    color: 'primary.contrastText'
                                }}
                            >
                                <Avatar sx={{ width: 80, height: 80, fontSize: '2rem', bgcolor: 'primary.main' }}>
                                    {scene.naam.substring(0, 2).toUpperCase()}
                                </Avatar>
                            </Box>
                        )}
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                {scene.naam}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                                {scene.kamerIds.map(kamerId => (
                                    <Chip 
                                        key={kamerId}
                                        label={kamers?.find(k => k.id === kamerId)?.naam || 'Onbekende kamer'}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                    />
                                ))}
                            </Box>
                            {scene.omschrijving && (
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, mt: 1 }}>
                                    {scene.omschrijving}
                                </Typography>
                            )}
                            
                            {hasInvalidControls && (
                                <Alert severity="warning" sx={{ mb: 2 }}>
                                    Deze scène bevat {invalidControls.length} ongeldige control(s). 
                                    Bewerk de scène om dit op te lossen.
                                </Alert>
                            )}
                            
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                                {scene.controls.map(sc => {
                                    const control = getControl(sc.controlId)
                                    return control ? (
                                        <Chip 
                                            key={sc.controlId}
                                            size="small"
                                            icon={getControlIcon(control.type)}
                                            label={control.naam}
                                            sx={{ 
                                                bgcolor: getControlColor(control.type) + '20',
                                                color: getControlColor(control.type)
                                            }}
                                        />
                                    ) : (
                                        <Chip 
                                            key={sc.controlId}
                                            size="small"
                                            label="Ongeldig control"
                                            color="error"
                                            variant="outlined"
                                        />
                                    )
                                })}
                            </Box>
                            {timeslots && timeslots.filter(t => t.sceneId === scene.id).length > 0 && (
                                <Box sx={{ mt: 1 }}>
                                    <Divider sx={{ mb: 1 }} />
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <ScheduleIcon fontSize="small" color="action" />
                                        <Typography variant="caption" color="text.secondary">
                                            Gekoppelde tijdsloten:
                                        </Typography>
                                    </Box>
                                    {timeslots.filter(t => t.sceneId === scene.id).map(timeslot => (
                                        <Chip 
                                            key={timeslot.id}
                                            size="small"
                                            icon={<ScheduleIcon />}
                                            label={`${timeslot.startTime} - ${timeslot.endTime}`}
                                            sx={{ mr: 0.5, mb: 0.5 }}
                                            color="primary"
                                            variant="outlined"
                                        />
                                    ))}
                                </Box>
                            )}
                        </CardContent>
                        <CardActions>
                            <Button 
                                size="small" 
                                color="success"
                                startIcon={<PlayArrowIcon />}
                                onClick={() => handleActivateScene(scene)}
                                disabled={activatingSceneId === scene.id}
                            >
                                {activatingSceneId === scene.id ? 'Activeren...' : 'Activeren'}
                            </Button>
                            <Button 
                                size="small" 
                                startIcon={<EditIcon />}
                                onClick={() => handleEdit(scene)}
                            >
                                Bewerken
                            </Button>
                            <Button 
                                size="small" 
                                color="error"
                                startIcon={<DeleteIcon />}
                                onClick={() => handleDeleteClick(scene)}
                            >
                                Verwijderen
                            </Button>
                        </CardActions>
                    </Card>
                )})}
            </Box>

            {(!scenes || scenes.length === 0) && (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <TheaterComedyIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                        Geen scènes beschikbaar
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Klik op de + knop om een nieuwe scène toe te voegen
                    </Typography>
                </Paper>
            )}

            <Fab 
                color="primary" 
                aria-label="add"
                onClick={openAddDialog}
                sx={{ position: 'fixed', bottom: 24, right: 24 }}
            >
                <AddIcon />
            </Fab>

            {/* Add/Edit Dialog */}
            <Dialog 
                open={formDialogOpen} 
                onClose={() => { setFormDialogOpen(false); resetForm(); }} 
                maxWidth="md" 
                fullWidth
            >
                <DialogTitle>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">
                            {editId ? 'Scène Bewerken' : 'Nieuwe Scène Toevoegen'}
                        </Typography>
                        <IconButton onClick={() => { setFormDialogOpen(false); resetForm(); }}>
                            <CloseIcon />
                        </IconButton>
                    </Stack>
                </DialogTitle>
                <Divider />
                <form onSubmit={handleSubmit}>
                    <DialogContent>
                        <Stack spacing={3} sx={{ mt: 1 }}>
                            <TextField
                                label="Naam"
                                value={form.naam}
                                onChange={e => setForm(f => ({ ...f, naam: e.target.value }))}
                                required
                                fullWidth
                                autoFocus
                            />
                            
                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Selecteer Kamers *
                                </Typography>
                                <Paper variant="outlined" sx={{ p: 2, maxHeight: 200, overflow: 'auto' }}>
                                    {kamers?.map(kamer => (
                                        <FormControl key={kamer.id} component="fieldset" sx={{ display: 'block' }}>
                                            <Stack direction="row" alignItems="center">
                                                <Checkbox
                                                    checked={form.kamerIds.includes(kamer.id)}
                                                    onChange={(e) => {
                                                        const newKamerIds = e.target.checked
                                                            ? [...form.kamerIds, kamer.id]
                                                            : form.kamerIds.filter(id => id !== kamer.id)
                                                        setForm(f => ({ ...f, kamerIds: newKamerIds }))
                                                        // Reset selected controls when rooms change
                                                        setSelectedControls(new Set())
                                                        setControlValues(new Map())
                                                    }}
                                                />
                                                <Typography>{kamer.naam}</Typography>
                                            </Stack>
                                        </FormControl>
                                    ))}
                                </Paper>
                                {form.kamerIds.length > 0 && (
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                        {form.kamerIds.length} kamer(s) geselecteerd
                                    </Typography>
                                )}
                            </Box>
                            
                            <TextField
                                label="Afbeelding URL"
                                value={form.image}
                                onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                                fullWidth
                                placeholder="https://example.com/image.jpg"
                                helperText="Optioneel: URL van een afbeelding voor de scène"
                            />

                            <TextField
                                label="Omschrijving"
                                value={form.omschrijving}
                                onChange={e => setForm(f => ({ ...f, omschrijving: e.target.value }))}
                                multiline
                                rows={3}
                                fullWidth
                                placeholder="Beschrijf de scène..."
                            />

                            <Divider />
                            
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                Selecteer Controls voor deze Scène
                            </Typography>

                            {form.kamerIds.length === 0 && (
                                <Alert severity="info">
                                    Selecteer eerst één of meer kamers om controls te kunnen kiezen.
                                </Alert>
                            )}

                            {form.kamerIds.length > 0 && (!controls || controls.filter(c => form.kamerIds.includes(c.kamerId)).length === 0) && (
                                <Alert severity="warning">
                                    Geen controls beschikbaar in de geselecteerde kamer(s). Voeg eerst controls toe aan deze kamer(s).
                                </Alert>
                            )}

                            {form.kamerIds.length > 0 && (
                                <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                                    {controls?.filter(c => form.kamerIds.includes(c.kamerId)).map(control => {
                                    const isSelected = selectedControls.has(control.id)
                                    const isExpanded = expandedControls.has(control.id)
                                    const currentValue = controlValues.get(control.id) || control.defaultWaarde
                                    const kamerNaam = kamers?.find(k => k.id === control.kamerId)?.naam || 'Onbekend'

                                    return (
                                        <Paper key={control.id} sx={{ mb: 1 }} variant="outlined">
                                            <ListItem>
                                                <Checkbox
                                                    checked={isSelected}
                                                    onChange={() => handleControlToggle(control.id)}
                                                    sx={{ mr: 1 }}
                                                />
                                                <Box 
                                                    sx={{ 
                                                        mr: 2, 
                                                        color: getControlColor(control.type),
                                                        display: 'flex'
                                                    }}
                                                >
                                                    {getControlIcon(control.type)}
                                                </Box>
                                                <ListItemText
                                                    primary={control.naam}
                                                    secondary={`Type: ${control.type} • Kamer: ${kamerNaam}`}
                                                />
                                                {isSelected && (
                                                    <ListItemSecondaryAction>
                                                        <IconButton 
                                                            size="small"
                                                            onClick={() => toggleExpandControl(control.id)}
                                                        >
                                                            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                                        </IconButton>
                                                    </ListItemSecondaryAction>
                                                )}
                                            </ListItem>
                                            
                                            <Collapse in={isSelected && isExpanded}>
                                                <Box sx={{ p: 2, pt: 0 }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                                                        Stel de waarde in voor deze scène:
                                                    </Typography>
                                                    <ControlFormFields
                                                        controlType={control.type}
                                                        defaultWaarde={currentValue}
                                                        onDefaultWaardeChange={(value) => handleControlValueChange(control.id, value)}
                                                    />
                                                </Box>
                                            </Collapse>
                                        </Paper>
                                    )
                                })}
                                </List>
                            )}

                            {selectedControls.size > 0 && (
                                <Alert severity="info">
                                    {selectedControls.size} control(s) geselecteerd
                                </Alert>
                            )}
                        </Stack>
                    </DialogContent>
                    <Divider />
                    <DialogActions sx={{ p: 2 }}>
                        <Button onClick={() => { setFormDialogOpen(false); resetForm(); }}>
                            Annuleren
                        </Button>
                        <Button 
                            type="submit" 
                            variant="contained" 
                            startIcon={editId ? <EditIcon /> : <AddIcon />}
                            disabled={!form.naam || form.kamerIds.length === 0 || selectedControls.size === 0}
                        >
                            {editId ? 'Opslaan' : 'Toevoegen'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Scène Verwijderen</DialogTitle>
                <DialogContent>
                    <Typography>
                        Weet je zeker dat je de scène "{sceneToDelete?.naam}" wilt verwijderen?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>
                        Annuleren
                    </Button>
                    <Button 
                        onClick={handleDeleteConfirm} 
                        color="error" 
                        variant="contained"
                        startIcon={<DeleteIcon />}
                    >
                        Verwijderen
                    </Button>
                </DialogActions>
            </Dialog>
            
            {/* Success/Error Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert 
                    onClose={() => setSnackbar({ ...snackbar, open: false })} 
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    )
}
