import { useState } from 'react'
import { useTimeslots, useAddTimeslot, useUpdateTimeslot, useDeleteTimeslot } from '../hooks/useTimeslots.ts'
import { useScenes } from '../hooks/useScenes.ts'
import type { Timeslot } from '../model/timeslot.ts'
import {
    Box,
    Button,
    Card,
    CardContent,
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
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import ScheduleIcon from '@mui/icons-material/Schedule'
import AccessTimeIcon from '@mui/icons-material/AccessTime'

type TimeslotForm = Omit<Timeslot, 'id'>

export default function TimeslotsAdmin() {
    const { timeslots, isLoading, isError } = useTimeslots()
    const { scenes } = useScenes()
    const { addTimeslot } = useAddTimeslot()
    const { updateTimeslot } = useUpdateTimeslot()
    const { deleteTimeslot } = useDeleteTimeslot()

    const [form, setForm] = useState<TimeslotForm>({
        sceneId: '',
        startTime: '07:00',
        endTime: '10:00'
    })
    const [editId, setEditId] = useState<string | null>(null)
    const [formDialogOpen, setFormDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [timeslotToDelete, setTimeslotToDelete] = useState<Timeslot | null>(null)
    const [validationError, setValidationError] = useState<string | null>(null)

    // Helper function to convert time string to minutes since midnight
    const timeToMinutes = (time: string): number => {
        const [hours, minutes] = time.split(':').map(Number)
        return hours * 60 + minutes
    }

    // Check if two timeslots overlap
    const timeslotsOverlap = (
        start1: string, 
        end1: string, 
        start2: string, 
        end2: string
    ): boolean => {
        const start1Minutes = timeToMinutes(start1)
        const end1Minutes = timeToMinutes(end1)
        const start2Minutes = timeToMinutes(start2)
        const end2Minutes = timeToMinutes(end2)

        // Check for overlap
        return (start1Minutes < end2Minutes && end1Minutes > start2Minutes)
    }

    // Validate timeslot doesn't overlap with existing ones
    const validateTimeslot = (
        startTime: string, 
        endTime: string, 
        currentEditId: string | null
    ): string | null => {
        // Check if end time is after start time
        if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
            return 'Eindtijd moet na starttijd zijn'
        }

        if (!timeslots) return null

        // Check for overlaps with other timeslots
        for (const timeslot of timeslots) {
            // Skip the current timeslot if we're editing
            if (currentEditId && timeslot.id === currentEditId) continue

            if (timeslotsOverlap(startTime, endTime, timeslot.startTime, timeslot.endTime)) {
                const scene = scenes?.find(s => s.id === timeslot.sceneId)
                return `Dit tijdslot overlapte met bestaand tijdslot "${timeslot.startTime} - ${timeslot.endTime}" voor scène "${scene?.naam || 'Onbekend'}"`
            }
        }

        return null
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        
        const error = validateTimeslot(form.startTime, form.endTime, editId)
        if (error) {
            setValidationError(error)
            return
        }
        
        if (editId) {
            updateTimeslot({ id: editId, ...form })
            setEditId(null)
        } else {
            addTimeslot(form)
        }
        resetForm()
        setFormDialogOpen(false)
    }

    const resetForm = () => {
        setForm({
            sceneId: '',
            startTime: '07:00',
            endTime: '10:00'
        })
        setEditId(null)
        setValidationError(null)
    }

    const handleEdit = (timeslot: Timeslot) => {
        setForm({
            sceneId: timeslot.sceneId,
            startTime: timeslot.startTime,
            endTime: timeslot.endTime
        })
        setEditId(timeslot.id)
        setValidationError(null)
        setFormDialogOpen(true)
    }

    const handleDeleteClick = (timeslot: Timeslot) => {
        setTimeslotToDelete(timeslot)
        setDeleteDialogOpen(true)
    }

    const handleDeleteConfirm = () => {
        if (timeslotToDelete) {
            deleteTimeslot(timeslotToDelete.id)
            setDeleteDialogOpen(false)
            setTimeslotToDelete(null)
        }
    }

    const openAddDialog = () => {
        resetForm()
        setFormDialogOpen(true)
    }

    const getSceneName = (sceneId: string) => {
        const scene = scenes?.find(s => s.id === sceneId)
        return scene?.naam || 'Onbekende scène'
    }

    const handleTimeChange = (field: 'startTime' | 'endTime', value: string) => {
        const newForm = { ...form, [field]: value }
        setForm(newForm)
        
        // Validate on change
        const error = validateTimeslot(newForm.startTime, newForm.endTime, editId)
        setValidationError(error)
    }

    // Sort timeslots by start time
    const sortedTimeslots = timeslots?.sort((a, b) => 
        timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
    )

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Fout bij het laden van tijdsloten</Alert>

    return (
        <Box>
            <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
                Tijdsloten Beheren
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Tijdsloten worden dagelijks herhaald in een periode van 24u. Tijdsloten mogen niet overlappen.
            </Typography>

            <Box sx={{ 
                display: 'grid', 
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, 
                gap: 3 
            }}>
                {sortedTimeslots?.map(timeslot => {
                    const scene = scenes?.find(s => s.id === timeslot.sceneId)
                    
                    return (
                        <Box key={timeslot.id}>
                            <Card elevation={3}>
                                <CardContent>
                                    <Stack spacing={2}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <ScheduleIcon color="primary" />
                                            <Typography variant="h6">
                                                {timeslot.startTime} - {timeslot.endTime}
                                            </Typography>
                                        </Box>
                                        
                                        <Divider />
                                        
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">
                                                Gekoppelde Scène:
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                                {getSceneName(timeslot.sceneId)}
                                            </Typography>
                                        </Box>

                                        {scene?.image && (
                                            <Box
                                                component="img"
                                                src={scene.image}
                                                alt={scene.naam}
                                                sx={{
                                                    width: '100%',
                                                    height: 120,
                                                    objectFit: 'cover',
                                                    borderRadius: 1
                                                }}
                                            />
                                        )}

                                        <Chip 
                                            icon={<AccessTimeIcon />}
                                            label={`Duur: ${
                                                Math.floor((timeToMinutes(timeslot.endTime) - timeToMinutes(timeslot.startTime)) / 60)
                                            }u ${
                                                (timeToMinutes(timeslot.endTime) - timeToMinutes(timeslot.startTime)) % 60
                                            }min`}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    </Stack>
                                </CardContent>
                                <CardActions>
                                    <Button 
                                        size="small" 
                                        startIcon={<EditIcon />}
                                        onClick={() => handleEdit(timeslot)}
                                    >
                                        Bewerken
                                    </Button>
                                    <Button 
                                        size="small" 
                                        color="error"
                                        startIcon={<DeleteIcon />}
                                        onClick={() => handleDeleteClick(timeslot)}
                                    >
                                        Verwijderen
                                    </Button>
                                </CardActions>
                            </Card>
                        </Box>
                    )
                })}
            </Box>

            {(!timeslots || timeslots.length === 0) && (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <ScheduleIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                        Geen tijdsloten beschikbaar
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Klik op de + knop om een nieuw tijdslot toe te voegen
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
                maxWidth="sm" 
                fullWidth
            >
                <DialogTitle>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">
                            {editId ? 'Tijdslot Bewerken' : 'Nieuw Tijdslot Toevoegen'}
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
                            {validationError && (
                                <Alert severity="error">
                                    {validationError}
                                </Alert>
                            )}

                            <FormControl fullWidth required>
                                <InputLabel>Scène</InputLabel>
                                <Select
                                    value={form.sceneId}
                                    label="Scène"
                                    onChange={e => setForm(f => ({ ...f, sceneId: e.target.value }))}
                                >
                                    {scenes?.map(scene => (
                                        <MenuItem key={scene.id} value={scene.id}>
                                            {scene.naam}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <TextField
                                label="Starttijd"
                                type="time"
                                value={form.startTime}
                                onChange={e => handleTimeChange('startTime', e.target.value)}
                                required
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ step: 300 }} // 5 min intervals
                            />

                            <TextField
                                label="Eindtijd"
                                type="time"
                                value={form.endTime}
                                onChange={e => handleTimeChange('endTime', e.target.value)}
                                required
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ step: 300 }} // 5 min intervals
                            />

                            <Alert severity="info">
                                Dit tijdslot wordt dagelijks herhaald. Zorg ervoor dat het niet overlapte met andere tijdsloten.
                            </Alert>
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
                            disabled={!!validationError || !form.sceneId}
                        >
                            {editId ? 'Opslaan' : 'Toevoegen'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Tijdslot Verwijderen</DialogTitle>
                <DialogContent>
                    <Typography>
                        Weet je zeker dat je het tijdslot "{timeslotToDelete?.startTime} - {timeslotToDelete?.endTime}" 
                        voor scène "{getSceneName(timeslotToDelete?.sceneId || '')}" wilt verwijderen?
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
