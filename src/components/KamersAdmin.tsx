import { useState, useEffect } from 'react'
import { useKamers, useAddKamer, useUpdateKamer, useDeleteKamer } from '../hooks/useKamers.ts'
import { type Kamer } from '../model/kamer.ts'
import {
    Box,
    Button,
    Card,
    CardHeader,
    CircularProgress,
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
    Paper,
    Chip,
    CardContent,
    Fab
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom'
import CloseIcon from '@mui/icons-material/Close'
import ControlsAdmin from './ControlsAdmin.tsx'

type KamerForm = Omit<Kamer, 'id'>

interface KamersAdminProps {
    verdiepingId: string
    verdiepingWidth: number
    verdiepingHeight: number
}

export default function KamersAdmin({ verdiepingId, verdiepingWidth, verdiepingHeight }: KamersAdminProps) {
    const { kamers, isLoading, isError } = useKamers(verdiepingId)
    const { addKamer } = useAddKamer()
    const { updateKamer } = useUpdateKamer()
    const { deleteKamer } = useDeleteKamer()

    const [form, setForm] = useState<KamerForm>({
        naam: '',
        verdiepingId,
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        omschrijving: ''
    })

    useEffect(() => {
        setForm(f => ({ ...f, verdiepingId }))
    }, [verdiepingId])

    const [editId, setEditId] = useState<string | null>(null)
    const [formDialogOpen, setFormDialogOpen] = useState(false)
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
    const [selectedKamer, setSelectedKamer] = useState<Kamer | null>(null)
    const [detailsKamer, setDetailsKamer] = useState<Kamer | null>(null)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (editId) {
            updateKamer({ id: editId, ...form })
            setEditId(null)
        } else {
            addKamer(form)
        }
        resetForm()
        setFormDialogOpen(false)
    }

    const resetForm = () => {
        setForm({
            naam: '',
            verdiepingId,
            x: 0,
            y: 0,
            width: 100,
            height: 100,
            omschrijving: ''
        })
        setEditId(null)
    }

    const handleEdit = (kamer: Kamer) => {
        setForm({
            naam: kamer.naam,
            verdiepingId: kamer.verdiepingId,
            x: kamer.x,
            y: kamer.y,
            width: kamer.width,
            height: kamer.height,
            omschrijving: kamer.omschrijving || ''
        })
        setEditId(kamer.id)
        setFormDialogOpen(true)
        setDetailsDialogOpen(false)
    }

    const handleDelete = (id: string) => {
        deleteKamer(id)
        setDetailsDialogOpen(false)
        if (selectedKamer?.id === id) {
            setSelectedKamer(null)
        }
    }

    const openAddDialog = () => {
        resetForm()
        setFormDialogOpen(true)
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Fout bij het laden van kamers</Alert>

    return (
        <Box>
            <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" mb={2}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <MeetingRoomIcon color="secondary" sx={{ fontSize: 32 }} />
                        <Typography variant="h4" component="h2">
                            Kamers Beheren
                        </Typography>
                    </Stack>
                    <Button 
                        variant="contained" 
                        color="secondary"
                        startIcon={<AddIcon />}
                        onClick={openAddDialog}
                    >
                        Kamer Toevoegen
                    </Button>
                </Stack>
                <Divider sx={{ mb: 3 }} />
                
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
                    {kamers?.map(k => (
                        <Box key={k.id}>
                            <Card 
                                elevation={2}
                                sx={{ 
                                    height: '100%',
                                    cursor: 'pointer',
                                    border: selectedKamer?.id === k.id ? 2 : 0,
                                    borderColor: 'secondary.main',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 6
                                    }
                                }}
                                onClick={() => setSelectedKamer(k)}
                            >
                                <CardHeader
                                    avatar={<MeetingRoomIcon color="secondary" />}
                                    title={<Typography variant="h6">{k.naam}</Typography>}
                                    subheader={
                                        <Chip 
                                            label={`${k.width} × ${k.height}`} 
                                            size="small" 
                                            sx={{ mt: 0.5 }}
                                            color="secondary"
                                            variant="outlined"
                                        />
                                    }
                                    action={
                                        <IconButton
                                            onClick={e => {
                                                e.stopPropagation()
                                                setDetailsKamer(k)
                                                setDetailsDialogOpen(true)
                                            }}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    }
                                />
                                {k.omschrijving && (
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">
                                            {k.omschrijving}
                                        </Typography>
                                    </CardContent>
                                )}
                            </Card>
                        </Box>
                    ))}
                </Box>

                {(!kamers || kamers.length === 0) && (
                    <Alert severity="info">
                        Nog geen kamers toegevoegd. Klik op de + knop om een kamer toe te voegen.
                    </Alert>
                )}
            </Paper>

            {selectedKamer && (
                <>
                    <Divider sx={{ my: 3 }} />
                    <Box sx={{ mb: 2 }}>
                        <Chip 
                            label={`Geselecteerde kamer: ${selectedKamer.naam}`}
                            color="secondary"
                            onDelete={() => setSelectedKamer(null)}
                        />
                    </Box>
                    <ControlsAdmin
                        kamerId={selectedKamer.id}
                        kamerWidth={selectedKamer.width}
                        kamerHeight={selectedKamer.height}
                    />
                </>
            )}

            <Fab 
                color="secondary" 
                aria-label="add"
                onClick={openAddDialog}
                sx={{ position: 'fixed', bottom: 24, right: 24 }}
            >
                <AddIcon />
            </Fab>

            {/* Form Dialog */}
            <Dialog 
                open={formDialogOpen} 
                onClose={() => { setFormDialogOpen(false); resetForm(); }}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">
                            {editId ? 'Kamer Bewerken' : 'Nieuwe Kamer Toevoegen'}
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
                                placeholder="bijv. Woonkamer, Keuken, Slaapkamer..."
                            />
                            
                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Positie op verdieping
                                </Typography>
                                <Stack direction="row" spacing={2}>
                                    <TextField
                                        label="X-positie"
                                        type="number"
                                        value={form.x}
                                        onChange={e => setForm(f => ({ ...f, x: Number(e.target.value) }))}
                                        inputProps={{ min: 0, max: verdiepingWidth }}
                                        fullWidth
                                    />
                                    <TextField
                                        label="Y-positie"
                                        type="number"
                                        value={form.y}
                                            onChange={e => setForm(f => ({ ...f, y: Number(e.target.value) }))}
                                        inputProps={{ min: 0, max: verdiepingHeight }}
                                        fullWidth
                                    />
                                </Stack>
                            </Box>

                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Afmetingen
                                </Typography>
                                <Stack direction="row" spacing={2}>
                                    <TextField
                                        label="Breedte"
                                        type="number"
                                        value={form.width}
                                        onChange={e => setForm(f => ({ ...f, width: Number(e.target.value) }))}
                                        inputProps={{ min: 10 }}
                                        fullWidth
                                    />
                                    <TextField
                                        label="Hoogte"
                                        type="number"
                                        value={form.height}
                                        onChange={e => setForm(f => ({ ...f, height: Number(e.target.value) }))}
                                        inputProps={{ min: 10 }}
                                        fullWidth
                                    />
                                </Stack>
                            </Box>

                            <TextField
                                label="Omschrijving"
                                value={form.omschrijving}
                                onChange={e => setForm(f => ({ ...f, omschrijving: e.target.value }))}
                                multiline
                                rows={3}
                                fullWidth
                                placeholder="Optionele beschrijving..."
                            />
                        </Stack>
                    </DialogContent>
                    <Divider />
                    <DialogActions sx={{ p: 2 }}>
                        <Button onClick={() => { setFormDialogOpen(false); resetForm(); }}>
                            Annuleren
                        </Button>
                        <Button type="submit" variant="contained" startIcon={editId ? <EditIcon /> : <AddIcon />}>
                            {editId ? 'Opslaan' : 'Toevoegen'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Details Dialog */}
            <Dialog 
                open={detailsDialogOpen} 
                onClose={() => setDetailsDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <MeetingRoomIcon color="secondary" />
                        <Typography variant="h6">{detailsKamer?.naam}</Typography>
                    </Stack>
                </DialogTitle>
                <Divider />
                <DialogContent>
                    {detailsKamer && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Positie</Typography>
                                <Typography variant="body1">X: {detailsKamer.x}, Y: {detailsKamer.y}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Afmetingen</Typography>
                                <Typography variant="body1">{detailsKamer.width} × {detailsKamer.height}</Typography>
                            </Box>
                            {detailsKamer.omschrijving && (
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Omschrijving</Typography>
                                    <Typography variant="body1">{detailsKamer.omschrijving}</Typography>
                                </Box>
                            )}
                        </Stack>
                    )}
                </DialogContent>
                <Divider />
                <DialogActions sx={{ p: 2 }}>
                    <Button
                        startIcon={<DeleteIcon />}
                        color="error"
                        onClick={() => detailsKamer && handleDelete(detailsKamer.id)}
                    >
                        Verwijderen
                    </Button>
                    <Button
                        startIcon={<EditIcon />}
                        variant="contained"
                        onClick={() => detailsKamer && handleEdit(detailsKamer)}
                    >
                        Bewerken
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}
