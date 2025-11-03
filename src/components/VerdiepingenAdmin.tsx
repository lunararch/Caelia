import { useState } from 'react'
import {
    useVerdiepingen,
    useAddVerdieping,
    useUpdateVerdieping,
    useDeleteVerdieping
} from '../hooks/useVerdiepingen.ts'
import { type Verdieping } from '../model/verdieping.ts'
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
    Paper,
    Divider,
    Chip,
    CardContent
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import LayersIcon from '@mui/icons-material/Layers'
import CloseIcon from '@mui/icons-material/Close'

type VerdiepingForm = Omit<Verdieping, 'id'>

interface VerdiepingenAdminProps {
    onChange?: () => void
    onSelect?: (verdieping: Verdieping) => void
}

export default function VerdiepingenAdmin({ onChange, onSelect }: VerdiepingenAdminProps) {
    const { verdiepingen, isLoading, isError } = useVerdiepingen()
    const { addVerdieping } = useAddVerdieping()
    const { updateVerdieping } = useUpdateVerdieping()
    const { deleteVerdieping } = useDeleteVerdieping()

    const [form, setForm] = useState<VerdiepingForm>({
        naam: '',
        width: 800,
        height: 600,
        x: 0,
        y: 0,
        omschrijving: ''
    })
    const [editId, setEditId] = useState<string | null>(null)
    const [formDialogOpen, setFormDialogOpen] = useState(false)
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
    const [selectedVerdieping, setSelectedVerdieping] = useState<Verdieping | null>(null)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (editId) {
            updateVerdieping({ id: editId, ...form })
            setEditId(null)
        } else {
            addVerdieping(form)
        }
        resetForm()
        setFormDialogOpen(false)
        onChange?.()
    }

    const resetForm = () => {
        setForm({
            naam: '',
            width: 800,
            height: 600,
            x: 0,
            y: 0,
            omschrijving: ''
        })
        setEditId(null)
    }

    const handleEdit = (verdieping: Verdieping) => {
        setForm({
            naam: verdieping.naam,
            width: verdieping.width,
            height: verdieping.height,
            x: verdieping.x,
            y: verdieping.y,
            omschrijving: verdieping.omschrijving || ''
        })
        setEditId(verdieping.id)
        setFormDialogOpen(true)
        setDetailsDialogOpen(false)
    }

    const handleDelete = (id: string) => {
        deleteVerdieping(id)
        setDetailsDialogOpen(false)
        if (selectedVerdieping?.id === id) {
            setSelectedVerdieping(null)
        }
        onChange?.()
    }

    const openAddDialog = () => {
        resetForm()
        setFormDialogOpen(true)
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Fout bij het laden van verdiepingen</Alert>

    return (
        <Box>
            <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" mb={2}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <LayersIcon color="primary" sx={{ fontSize: 32 }} />
                        <Typography variant="h4" component="h2">
                            Verdiepingen Beheren
                        </Typography>
                    </Stack>
                    <Button 
                        variant="contained" 
                        startIcon={<AddIcon />}
                        onClick={openAddDialog}
                    >
                        Verdieping Toevoegen
                    </Button>
                </Stack>
                <Divider sx={{ mb: 3 }} />
                
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
                    {verdiepingen?.map(v => (
                        <Box key={v.id}>
                            <Card 
                                elevation={2}
                                sx={{ 
                                    height: '100%',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    border: selectedVerdieping?.id === v.id ? 2 : 0,
                                    borderColor: 'primary.main',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 6
                                    }
                                }}
                                onClick={() => {
                                    setSelectedVerdieping(v)
                                    onSelect?.(v)
                                }}
                            >
                                <CardHeader
                                    avatar={<LayersIcon color="primary" />}
                                    title={<Typography variant="h6">{v.naam}</Typography>}
                                    subheader={
                                        <Chip 
                                            label={`${v.width} × ${v.height}`} 
                                            size="small" 
                                            sx={{ mt: 0.5 }}
                                            variant="outlined"
                                            color="primary"
                                        />
                                    }
                                    action={
                                        <IconButton
                                            onClick={e => {
                                                e.stopPropagation()
                                                setSelectedVerdieping(v)
                                                setDetailsDialogOpen(true)
                                            }}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    }
                                />
                                {v.omschrijving && (
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">
                                            {v.omschrijving}
                                        </Typography>
                                    </CardContent>
                                )}
                            </Card>
                        </Box>
                    ))}
                </Box>
            </Paper>

            <Dialog 
                open={formDialogOpen} 
                onClose={() => { setFormDialogOpen(false); resetForm(); }}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">
                            {editId ? 'Verdieping Bewerken' : 'Nieuwe Verdieping Toevoegen'}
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
                                placeholder="bijv. Begane grond, Eerste verdieping..."
                            />
                            
                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Afmetingen (pixels)
                                </Typography>
                                <Stack direction="row" spacing={2}>
                                    <TextField
                                        label="Breedte"
                                        type="number"
                                        value={form.width}
                                        onChange={e => setForm(f => ({ ...f, width: Number(e.target.value) }))}
                                        inputProps={{ min: 100 }}
                                        fullWidth
                                    />
                                    <TextField
                                        label="Hoogte"
                                        type="number"
                                        value={form.height}
                                        onChange={e => setForm(f => ({ ...f, height: Number(e.target.value) }))}
                                        inputProps={{ min: 100 }}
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

            <Dialog 
                open={detailsDialogOpen} 
                onClose={() => setDetailsDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <LayersIcon color="primary" />
                        <Typography variant="h6">{selectedVerdieping?.naam}</Typography>
                    </Stack>
                </DialogTitle>
                <Divider />
                <DialogContent>
                    {selectedVerdieping && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Afmetingen</Typography>
                                <Typography variant="body1">{selectedVerdieping.width} × {selectedVerdieping.height} pixels</Typography>
                            </Box>
                            {selectedVerdieping.omschrijving && (
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Omschrijving</Typography>
                                    <Typography variant="body1">{selectedVerdieping.omschrijving}</Typography>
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
                        onClick={() => selectedVerdieping && handleDelete(selectedVerdieping.id)}
                    >
                        Verwijderen
                    </Button>
                    <Button
                        startIcon={<EditIcon />}
                        variant="contained"
                        onClick={() => selectedVerdieping && handleEdit(selectedVerdieping)}
                    >
                        Bewerken
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}