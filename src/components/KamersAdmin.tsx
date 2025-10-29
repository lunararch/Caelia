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
    Divider
} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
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
    const [modalOpen, setModalOpen] = useState(false)
    const [modalKamer, setModalKamer] = useState<Kamer | null>(null)
    const [selectedKamer, setSelectedKamer] = useState<Kamer | null>(null)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (editId) {
            updateKamer({ id: editId, ...form })
            setEditId(null)
        } else {
            addKamer(form)
        }
        setForm({
            naam: '',
            verdiepingId,
            x: 0,
            y: 0,
            width: 100,
            height: 100,
            omschrijving: ''
        })
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Error loading kamers</Alert>

    return (
        <Box>
            <Typography variant="h5" gutterBottom>
                Kamers beheren voor deze verdieping
            </Typography>
            <Box component="form" onSubmit={handleSubmit} mb={3}>
                <Stack spacing={2}>
                    <TextField
                        label="Naam"
                        value={form.naam}
                        onChange={e => setForm(f => ({ ...f, naam: e.target.value }))}
                        required
                        fullWidth
                    />
                    <Stack direction="row" spacing={2}>
                        <TextField
                            label="X"
                            type="number"
                            value={form.x}
                            onChange={e => setForm(f => ({ ...f, x: Number(e.target.value) }))}
                            inputProps={{ min: 0, max: verdiepingWidth }}
                            fullWidth
                        />
                        <TextField
                            label="Y"
                            type="number"
                            value={form.y}
                            onChange={e => setForm(f => ({ ...f, y: Number(e.target.value) }))}
                            inputProps={{ min: 0, max: verdiepingHeight }}
                            fullWidth
                        />
                    </Stack>
                    <Stack direction="row" spacing={2}>
                        <TextField
                            label="Breedte"
                            type="number"
                            value={form.width}
                            onChange={e => setForm(f => ({ ...f, width: Number(e.target.value) }))}
                            inputProps={{ min: 0 }}
                            fullWidth
                        />
                        <TextField
                            label="Hoogte"
                            type="number"
                            value={form.height}
                            onChange={e => setForm(f => ({ ...f, height: Number(e.target.value) }))}
                            inputProps={{ min: 0 }}
                            fullWidth
                        />
                    </Stack>
                    <TextField
                        label="Omschrijving"
                        value={form.omschrijving}
                        onChange={e => setForm(f => ({ ...f, omschrijving: e.target.value }))}
                        multiline
                        rows={2}
                        fullWidth
                    />
                    <Stack direction="row" spacing={2}>
                        <Button type="submit" variant="contained">
                            {editId ? 'Opslaan' : 'Toevoegen'}
                        </Button>
                        {editId && (
                            <Button onClick={() => setEditId(null)} variant="outlined">
                                Annuleren
                            </Button>
                        )}
                    </Stack>
                </Stack>
            </Box>
            <Box display="flex" gap={2} sx={{ overflowX: 'auto', py: 2 }} flexWrap="wrap">
                {kamers?.map(k => (
                    <Card
                        key={k.id}
                        sx={{ minWidth: 250, cursor: 'pointer' }}
                        onClick={() => setSelectedKamer(k)}
                    >
                        <CardHeader
                            title={k.naam}
                            action={
                                <IconButton
                                    onClick={e => {
                                        e.stopPropagation()
                                        setModalKamer(k)
                                        setModalOpen(true)
                                    }}
                                >
                                    <MoreVertIcon />
                                </IconButton>
                            }
                        />
                    </Card>
                ))}
            </Box>

            {selectedKamer && (
                <>
                    <Divider sx={{ my: 3 }} />
                    <ControlsAdmin
                        kamerId={selectedKamer.id}
                    />
                </>
            )}

            <Dialog open={modalOpen} onClose={() => setModalOpen(false)}>
                <DialogTitle>{modalKamer?.naam}</DialogTitle>
                <DialogContent>
                    {modalKamer && (
                        <Stack spacing={1} mt={1}>
                            <Typography>
                                <strong>Positie:</strong> ({modalKamer.x}, {modalKamer.y})
                            </Typography>
                            <Typography>
                                <strong>Afmetingen:</strong> {modalKamer.width} x {modalKamer.height}
                            </Typography>
                            <Typography>
                                <strong>Omschrijving:</strong> {modalKamer.omschrijving}
                            </Typography>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => {
                            if (modalKamer) {
                                setForm({
                                    naam: modalKamer.naam,
                                    verdiepingId: modalKamer.verdiepingId,
                                    x: modalKamer.x,
                                    y: modalKamer.y,
                                    width: modalKamer.width,
                                    height: modalKamer.height,
                                    omschrijving: modalKamer.omschrijving || ''
                                })
                                setEditId(modalKamer.id)
                                setModalOpen(false)
                            }
                        }}
                    >
                        Bewerken
                    </Button>
                    <Button
                        color="error"
                        onClick={() => {
                            if (modalKamer) {
                                deleteKamer(modalKamer.id)
                                setModalOpen(false)
                            }
                        }}
                    >
                        Verwijderen
                    </Button>
                    <Button onClick={() => setModalOpen(false)}>Sluiten</Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}
