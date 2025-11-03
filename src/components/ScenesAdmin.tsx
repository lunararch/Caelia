import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useScenes, useAddScene, useUpdateScene, useDeleteScene } from '../hooks/useScenes'
import { useControls } from '../hooks/useControls'
import { useKamers } from '../hooks/useKamers'
import { useTimeslots } from '../hooks/useTimeslots'
import { useTimeslotPolling } from '../hooks/useTimeslotPolling'
import { activateScene } from '../services/sceneActivationService'
import type { Scene, SceneControl } from '../model/scene'
import type { ControlValue } from '../model/control'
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
    Typography,
    Alert,
    Divider,
    Fab,
    CircularProgress,
    Chip,
    Snackbar,
    Paper,
    Avatar
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy'
import ScheduleIcon from '@mui/icons-material/Schedule'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { getControlIcon, getControlColor } from './ControlCard'
import { SceneFormDialog } from './SceneFormDialog'
import { sceneToForm, createEmptySceneForm, getControlsForScene, getDefaultControlValue } from '../utils/sceneHelpers'
import type { SceneForm } from '../utils/sceneHelpers'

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

    const [form, setForm] = useState<SceneForm>(createEmptySceneForm())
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

    const handleSave = () => {
        const sceneControls: SceneControl[] = Array.from(selectedControls).map(controlId => {
            const control = controls?.find(c => c.id === controlId)
            const waarde = controlValues.get(controlId) || (control ? getDefaultControlValue(control) : { on_off: 'off', brightness: 0 })
            return {
                controlId,
                waarde
            }
        })

        const sceneData = {
            ...form,
            controls: sceneControls,
            isGlobal: true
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
        setForm(createEmptySceneForm())
        setSelectedControls(new Set())
        setControlValues(new Map())
        setExpandedControls(new Set())
        setEditId(null)
    }

    const handleEdit = (scene: Scene) => {
        setForm(sceneToForm(scene))
        setSelectedControls(new Set(scene.controls.map(sc => sc.controlId)))
        setControlValues(new Map(scene.controls.map(sc => [sc.controlId, sc.waarde])))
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
        const newValues = new Map(controlValues)
        
        if (newSelected.has(controlId)) {
            newSelected.delete(controlId)
            newValues.delete(controlId)
        } else {
            newSelected.add(controlId)
            const control = controls?.find(c => c.id === controlId)
            if (control) {
                newValues.set(controlId, control.defaultWaarde)
            }
        }
        
        setSelectedControls(newSelected)
        setControlValues(newValues)
    }

    const handleControlValueChange = (controlId: string, value: ControlValue) => {
        setControlValues(new Map(controlValues).set(controlId, value))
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

    const getControl = (controlId: string) => controls?.find(c => c.id === controlId)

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
                    const sceneTimeslots = timeslots?.filter(t => t.sceneId === scene.id) || []
                    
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
                                
                                {sceneTimeslots.length > 0 && (
                                    <Box sx={{ mt: 1 }}>
                                        <Divider sx={{ mb: 1 }} />
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                            <ScheduleIcon fontSize="small" color="action" />
                                            <Typography variant="caption" color="text.secondary">
                                                Gekoppelde tijdsloten:
                                            </Typography>
                                        </Box>
                                        {sceneTimeslots.map(timeslot => (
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
                    )
                })}
            </Box>

            {(!scenes || scenes.length === 0) && (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <TheaterComedyIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                        Geen scènes beschikbaar
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Klik op de + knop om een nieuwe scène aan te maken
                    </Typography>
                </Paper>
            )}

            <Fab
                color="primary"
                aria-label="add"
                sx={{ position: 'fixed', bottom: 16, right: 16 }}
                onClick={openAddDialog}
            >
                <AddIcon />
            </Fab>

            <SceneFormDialog
                open={formDialogOpen}
                editMode={editId !== null}
                form={form}
                kamers={kamers}
                controls={getControlsForScene(controls, form.kamerIds)}
                selectedControls={selectedControls}
                controlValues={controlValues}
                expandedControls={expandedControls}
                onClose={() => {
                    setFormDialogOpen(false)
                    resetForm()
                }}
                onSave={handleSave}
                onFormChange={setForm}
                onKamerToggle={(kamerId) => {
                    const newKamerIds = form.kamerIds.includes(kamerId)
                        ? form.kamerIds.filter(id => id !== kamerId)
                        : [...form.kamerIds, kamerId]
                    setForm({ ...form, kamerIds: newKamerIds })
                }}
                onControlToggle={handleControlToggle}
                onControlValueChange={handleControlValueChange}
                onExpandToggle={toggleExpandControl}
            />

            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Scène verwijderen</DialogTitle>
                <DialogContent>
                    Weet je zeker dat je de scène "{sceneToDelete?.naam}" wilt verwijderen?
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>Annuleren</Button>
                    <Button onClick={handleDeleteConfirm} color="error" variant="contained">
                        Verwijderen
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    )
}
