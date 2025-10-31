import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useScenes, useAddScene, useUpdateScene, useDeleteScene } from '../hooks/useScenes'
import { useControls } from '../hooks/useControls'
import { useKamers } from '../hooks/useKamers'
import { useTimeslotPolling } from '../hooks/useTimeslotPolling'
import { activateScene } from '../services/sceneActivationService'
import { useUser } from '../context/UserContext'
import type { Scene, SceneControl } from '../model/scene'
import type { Control, ControlValue } from '../model/control'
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
    Paper,
    List,
    ListItem,
    Checkbox,
    FormControl,
    Collapse,
    ListItemText,
    ListItemSecondaryAction,
    Tabs,
    Tab,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import PublicIcon from '@mui/icons-material/Public'
import PersonIcon from '@mui/icons-material/Person'
import { ControlFormFields } from '../components/ControlFormFields'
import { getControlIcon, getControlColor } from '../components/ControlCard'

interface SceneForm {
    naam: string
    kamerIds: string[]
    controls: SceneControl[]
    image: string
    omschrijving: string
}

export function ScenesPage() {
    const queryClient = useQueryClient()
    const { user } = useUser()
    const { scenes, isLoading, isError } = useScenes()
    const { controls } = useControls()
    const { kamers } = useKamers()
    const { activeSceneId } = useTimeslotPolling()
    const { addScene } = useAddScene()
    const { updateScene } = useUpdateScene()
    const { deleteScene } = useDeleteScene()

    const [tabValue, setTabValue] = useState(0)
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

    // Filter scenes: global scenes and personal scenes for current user
    const globalScenes = scenes?.filter(s => s.isGlobal !== false) || []
    const personalScenes = scenes?.filter(s => s.isGlobal === false && s.createdBy === user?.username) || []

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
                message: `Fout bij activeren van scène "${scene.naam}".`,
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
            isGlobal: false, // User scenes are always personal
            createdBy: user?.username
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

    const renderSceneCard = (scene: Scene, canEdit: boolean) => {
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
                    position: 'relative',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                {isActive && (
                    <Chip 
                        label="ACTIEF" 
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
                            bgcolor: scene.isGlobal !== false ? 'primary.light' : 'secondary.light',
                            color: scene.isGlobal !== false ? 'primary.contrastText' : 'secondary.contrastText'
                        }}
                    >
                        <Avatar sx={{ 
                            width: 80, 
                            height: 80, 
                            fontSize: '2rem', 
                            bgcolor: scene.isGlobal !== false ? 'primary.main' : 'secondary.main' 
                        }}>
                            {scene.naam.substring(0, 2).toUpperCase()}
                        </Avatar>
                    </Box>
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="h6">
                            {scene.naam}
                        </Typography>
                        {scene.isGlobal !== false && (
                            <Chip icon={<PublicIcon />} label="Globaal" size="small" color="primary" />
                        )}
                        {scene.isGlobal === false && (
                            <Chip icon={<PersonIcon />} label="Persoonlijk" size="small" color="secondary" />
                        )}
                    </Stack>
                    
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                        {scene.kamerIds.map(kamerId => (
                            <Chip 
                                key={kamerId}
                                label={kamers?.find(k => k.id === kamerId)?.naam || 'Onbekende kamer'}
                                size="small"
                                variant="outlined"
                            />
                        ))}
                    </Box>
                    
                    {scene.omschrijving && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {scene.omschrijving}
                        </Typography>
                    )}
                    
                    {hasInvalidControls && (
                        <Alert severity="warning" sx={{ mb: 1, py: 0 }}>
                            Bevat ongeldige controls
                        </Alert>
                    )}
                    
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {scene.controls.slice(0, 5).map(sc => {
                            const control = getControl(sc.controlId)
                            return control ? (
                                <Chip 
                                    key={sc.controlId}
                                    size="small"
                                    icon={getControlIcon(control.type)}
                                    label={control.naam}
                                    sx={{ fontSize: '0.7rem' }}
                                />
                            ) : null
                        })}
                        {scene.controls.length > 5 && (
                            <Chip 
                                size="small"
                                label={`+${scene.controls.length - 5} meer`}
                                sx={{ fontSize: '0.7rem' }}
                            />
                        )}
                    </Box>
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                    <Button 
                        size="small" 
                        color="success"
                        variant="contained"
                        startIcon={<PlayArrowIcon />}
                        onClick={() => handleActivateScene(scene)}
                        disabled={activatingSceneId === scene.id || hasInvalidControls}
                    >
                        {activatingSceneId === scene.id ? 'Activeren...' : 'Activeren'}
                    </Button>
                    {canEdit && (
                        <Box>
                            <IconButton 
                                size="small"
                                onClick={() => handleEdit(scene)}
                            >
                                <EditIcon />
                            </IconButton>
                            <IconButton 
                                size="small" 
                                color="error"
                                onClick={() => handleDeleteClick(scene)}
                            >
                                <DeleteIcon />
                            </IconButton>
                        </Box>
                    )}
                </CardActions>
            </Card>
        )
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Fout bij het laden van scènes</Alert>

    return (
        <Box sx={{ py: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                <Typography variant="h4">
                    Mijn Scènes
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openAddDialog}
                >
                    Nieuwe Scène
                </Button>
            </Stack>

            <Paper sx={{ mb: 3 }}>
                <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
                    <Tab label={`Globale Scènes (${globalScenes.length})`} icon={<PublicIcon />} iconPosition="start" />
                    <Tab label={`Mijn Scènes (${personalScenes.length})`} icon={<PersonIcon />} iconPosition="start" />
                </Tabs>
            </Paper>

            {/* Global Scenes Tab */}
            {tabValue === 0 && (
                <>
                    {globalScenes.length === 0 ? (
                        <Alert severity="info">
                            Geen globale scènes beschikbaar. De beheerder kan globale scènes aanmaken.
                        </Alert>
                    ) : (
                        <Box sx={{ 
                            display: 'grid', 
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, 
                            gap: 3 
                        }}>
                            {globalScenes.map(scene => renderSceneCard(scene, false))}
                        </Box>
                    )}
                </>
            )}

            {/* Personal Scenes Tab */}
            {tabValue === 1 && (
                <>
                    {personalScenes.length === 0 ? (
                        <Alert severity="info">
                            Je hebt nog geen persoonlijke scènes. Klik op "Nieuwe Scène" om er een aan te maken.
                        </Alert>
                    ) : (
                        <Box sx={{ 
                            display: 'grid', 
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, 
                            gap: 3 
                        }}>
                            {personalScenes.map(scene => renderSceneCard(scene, true))}
                        </Box>
                    )}
                </>
            )}

            <Fab 
                color="primary" 
                sx={{ position: 'fixed', bottom: 16, right: 16 }}
                onClick={openAddDialog}
            >
                <AddIcon />
            </Fab>

            {/* Add/Edit Scene Dialog */}
            <Dialog 
                open={formDialogOpen} 
                onClose={() => { setFormDialogOpen(false); resetForm(); }}
                maxWidth="md"
                fullWidth
            >
                <form onSubmit={handleSubmit}>
                    <DialogTitle>
                        {editId ? 'Scène Bewerken' : 'Nieuwe Persoonlijke Scène'}
                    </DialogTitle>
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
                                                        setSelectedControls(new Set())
                                                        setControlValues(new Map())
                                                    }}
                                                />
                                                <Typography>{kamer.naam}</Typography>
                                            </Stack>
                                        </FormControl>
                                    ))}
                                </Paper>
                            </Box>
                            
                            <TextField
                                label="Afbeelding URL"
                                value={form.image}
                                onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                                fullWidth
                                placeholder="https://example.com/image.jpg"
                            />

                            <TextField
                                label="Omschrijving"
                                value={form.omschrijving}
                                onChange={e => setForm(f => ({ ...f, omschrijving: e.target.value }))}
                                multiline
                                rows={2}
                                fullWidth
                            />

                            <Divider />
                            
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                Selecteer Controls
                            </Typography>

                            {form.kamerIds.length === 0 && (
                                <Alert severity="info">
                                    Selecteer eerst kamers om controls te kunnen kiezen.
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
                                                        secondary={`${control.type} • ${kamerNaam}`}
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
                            disabled={!form.naam || form.kamerIds.length === 0 || selectedControls.size === 0}
                        >
                            {editId ? 'Opslaan' : 'Aanmaken'}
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
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    )
}
