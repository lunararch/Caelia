import { useState } from 'react'
import { useScenes, useAddScene, useUpdateScene, useDeleteScene } from '../hooks/useScenes.ts'
import { useControls } from '../hooks/useControls.ts'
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
    Avatar,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Checkbox,
    Paper,
    Collapse
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import { getControlIcon, getControlColor } from './ControlCard'
import { ControlFormFields } from './ControlFormFields'

type SceneForm = Omit<Scene, 'id'>

export default function ScenesAdmin() {
    const { scenes, isLoading, isError } = useScenes()
    const { controls } = useControls()
    const { addScene } = useAddScene()
    const { updateScene } = useUpdateScene()
    const { deleteScene } = useDeleteScene()

    const [form, setForm] = useState<SceneForm>({
        naam: '',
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        
        const sceneControls: SceneControl[] = Array.from(selectedControls).map(controlId => ({
            controlId,
            waarde: controlValues.get(controlId) || controls?.find(c => c.id === controlId)?.defaultWaarde!
        }))

        const sceneData = {
            ...form,
            controls: sceneControls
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
                {scenes?.map(scene => (
                    <Card key={scene.id} elevation={3}>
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
                            {scene.omschrijving && (
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    {scene.omschrijving}
                                </Typography>
                            )}
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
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
                                    ) : null
                                })}
                            </Box>
                        </CardContent>
                        <CardActions>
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
                ))}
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

                            {(!controls || controls.length === 0) && (
                                <Alert severity="info">
                                    Geen controls beschikbaar. Voeg eerst controls toe aan kamers.
                                </Alert>
                            )}

                            <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                                {controls?.map(control => {
                                    const isSelected = selectedControls.has(control.id)
                                    const isExpanded = expandedControls.has(control.id)
                                    const currentValue = controlValues.get(control.id) || control.defaultWaarde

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
                                                    secondary={`Type: ${control.type}`}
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
                            disabled={!form.naam || selectedControls.size === 0}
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
        </Box>
    )
}
