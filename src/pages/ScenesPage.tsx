import { useState } from 'react'
import { useScenes, useAddScene, useUpdateScene, useDeleteScene } from '../hooks/useScenes'
import { useControls } from '../hooks/useControls'
import { useKamers } from '../hooks/useKamers'
import { useTimeslotPolling } from '../hooks/useTimeslotPolling'
import { activateScene } from '../services/sceneActivationService'
import { useUser } from '../context/UserContext'
import type { Scene, SceneControl } from '../model/scene'
import type { ControlValue } from '../model/control'
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
    Alert,
    Fab,
    CircularProgress,
    Snackbar,
    Tabs,
    Tab,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { SceneCard } from '../components/SceneCard'
import { SceneFormDialog } from '../components/SceneFormDialog'
import { createEmptySceneForm, sceneToForm, filterScenesByUser, type SceneForm } from '../utils/sceneHelpers'

export function ScenesPage() {
    const { user } = useUser()
    const { scenes, isLoading, isError } = useScenes()
    const { controls } = useControls()
    const { kamers } = useKamers()
    const { activeSceneId } = useTimeslotPolling()
    const { addScene } = useAddScene()
    const { updateScene } = useUpdateScene()
    const { deleteScene } = useDeleteScene()

    const [tabValue, setTabValue] = useState(0)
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

    const { globalScenes, personalScenes } = filterScenesByUser(scenes, user?.username)

    const handleActivateScene = async (scene: Scene) => {
        setActivatingSceneId(scene.id)
        try {
            await activateScene(scene)
            setSnackbar({
                open: true,
                message: `Scène "${scene.naam}" is geactiveerd!`,
                severity: 'success'
            })
        } catch (error) {
            setSnackbar({
                open: true,
                message: `Fout bij activeren van scène: ${error instanceof Error ? error.message : 'Onbekende fout'}`,
                severity: 'error'
            })
        } finally {
            setActivatingSceneId(null)
        }
    }

    const openAddDialog = () => {
        setEditId(null)
        setForm(createEmptySceneForm())
        setSelectedControls(new Set())
        setControlValues(new Map())
        setExpandedControls(new Set())
        setFormDialogOpen(true)
    }

    const openEditDialog = (scene: Scene) => {
        setEditId(scene.id)
        setForm(sceneToForm(scene))
        setSelectedControls(new Set(scene.controls.map(c => c.controlId)))
        setControlValues(new Map(scene.controls.map(c => [c.controlId, c.waarde])))
        setExpandedControls(new Set())
        setFormDialogOpen(true)
    }

    const openDeleteDialog = (scene: Scene) => {
        setSceneToDelete(scene)
        setDeleteDialogOpen(true)
    }

    const handleKamerToggle = (kamerId: string) => {
        const newKamerIds = form.kamerIds.includes(kamerId)
            ? form.kamerIds.filter(id => id !== kamerId)
            : [...form.kamerIds, kamerId]
        setForm({ ...form, kamerIds: newKamerIds })
        
        if (!form.kamerIds.includes(kamerId)) {
            const kamerControlIds = controls?.filter(c => c.kamerId === kamerId).map(c => c.id) || []
            const newSelected = new Set(selectedControls)
            const newValues = new Map(controlValues)
            kamerControlIds.forEach(id => {
                newSelected.delete(id)
                newValues.delete(id)
            })
            setSelectedControls(newSelected)
            setControlValues(newValues)
        }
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

    const handleExpandToggle = (controlId: string) => {
        const newExpanded = new Set(expandedControls)
        if (newExpanded.has(controlId)) {
            newExpanded.delete(controlId)
        } else {
            newExpanded.add(controlId)
        }
        setExpandedControls(newExpanded)
    }

    const handleSave = () => {
        const sceneControls: SceneControl[] = Array.from(selectedControls).map(controlId => ({
            controlId,
            waarde: controlValues.get(controlId)!
        }))

        const sceneData: Omit<Scene, 'id'> = {
            naam: form.naam,
            kamerIds: form.kamerIds,
            controls: sceneControls,
            image: form.image,
            omschrijving: form.omschrijving,
            isGlobal: user?.role === 'admin',
            createdBy: user?.username
        }

        if (editId) {
            updateScene({ id: editId, ...sceneData })
        } else {
            addScene(sceneData)
        }

        setFormDialogOpen(false)
    }

    const handleDelete = () => {
        if (sceneToDelete) {
            deleteScene(sceneToDelete.id)
            setDeleteDialogOpen(false)
            setSceneToDelete(null)
        }
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Fout bij het laden van scènes</Alert>

    const displayedScenes = tabValue === 0 ? globalScenes : personalScenes
    const canEdit = user?.role === 'admin' || tabValue === 1

    return (
        <Box sx={{ py: { xs: 2, sm: 3 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: { xs: 2, sm: 3 } }}>
                <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
                    Scènes
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openAddDialog}
                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                    Nieuwe Scène
                </Button>
            </Box>

            <Tabs value={tabValue} onChange={(_, val) => setTabValue(val)} sx={{ mb: { xs: 2, sm: 3 } }}>
                <Tab label="Globale Scènes" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }} />
                <Tab label="Mijn Scènes" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }} />
            </Tabs>

            {displayedScenes.length === 0 ? (
                <Alert severity="info" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    {tabValue === 0 ? 'Geen globale scènes beschikbaar.' : 'Je hebt nog geen persoonlijke scènes gemaakt.'}
                </Alert>
            ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: { xs: 2, sm: 3 } }}>
                    {displayedScenes.map(scene => (
                        <SceneCard
                            key={scene.id}
                            scene={scene}
                            isActive={activeSceneId === scene.id}
                            isActivating={activatingSceneId === scene.id}
                            canEdit={canEdit}
                            onActivate={handleActivateScene}
                            onEdit={openEditDialog}
                            onDelete={openDeleteDialog}
                        />
                    ))}
                </Box>
            )}

            <SceneFormDialog
                open={formDialogOpen}
                editMode={editId !== null}
                form={form}
                kamers={kamers}
                controls={controls}
                selectedControls={selectedControls}
                controlValues={controlValues}
                expandedControls={expandedControls}
                onClose={() => setFormDialogOpen(false)}
                onSave={handleSave}
                onFormChange={setForm}
                onKamerToggle={handleKamerToggle}
                onControlToggle={handleControlToggle}
                onControlValueChange={handleControlValueChange}
                onExpandToggle={handleExpandToggle}
            />

            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>Scène Verwijderen</DialogTitle>
                <DialogContent>
                    <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        Weet je zeker dat je de scène "{sceneToDelete?.naam}" wilt verwijderen?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
                    <Button onClick={() => setDeleteDialogOpen(false)} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        Annuleren
                    </Button>
                    <Button onClick={handleDelete} color="error" variant="contained" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        Verwijderen
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
            />

            <Fab
                color="primary"
                sx={{
                    position: 'fixed',
                    bottom: { xs: 16, sm: 24 },
                    right: { xs: 16, sm: 24 },
                }}
                onClick={openAddDialog}
            >
                <AddIcon />
            </Fab>
        </Box>
    )
}
