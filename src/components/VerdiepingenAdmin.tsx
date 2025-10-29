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
    Alert
} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'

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
    const [modalOpen, setModalOpen] = useState(false)
    const [modalVerdieping, setModalVerdieping] = useState<Verdieping | null>(null)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (editId) {
            updateVerdieping({ id: editId, ...form })
            setEditId(null)
        } else {
            addVerdieping(form)
        }
        setForm({
            naam: '',
            width: 800,
            height: 600,
            x: 0,
            y: 0,
            omschrijving: ''
        })
        onChange?.()
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Error loading verdiepingen</Alert>

    return (
        <Box>
            <Typography variant="h5" gutterBottom>
                Verdiepingen beheren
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
            <Box display="flex" gap={2} sx={{ overflowX: 'auto', py: 2 }}>
                {verdiepingen?.map(v => (
                    <Card
                        key={v.id}
                        sx={{ minWidth: 250, cursor: 'pointer' }}
                        onClick={() => onSelect?.(v)}
                    >
                        <CardHeader
                            title={v.naam}
                            action={
                                <IconButton
                                    onClick={e => {
                                        e.stopPropagation()
                                        setModalVerdieping(v)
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
            <Dialog open={modalOpen} onClose={() => setModalOpen(false)}>
                <DialogTitle>{modalVerdieping?.naam}</DialogTitle>
                <DialogContent>
                    {modalVerdieping && (
                        <Stack spacing={1} mt={1}>
                            <Typography>
                                <strong>Afmetingen:</strong> {modalVerdieping.width} x {modalVerdieping.height}
                            </Typography>
                            <Typography>
                                <strong>Omschrijving:</strong> {modalVerdieping.omschrijving}
                            </Typography>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => {
                            if (modalVerdieping) {
                                setForm({
                                    naam: modalVerdieping.naam,
                                    width: modalVerdieping.width,
                                    height: modalVerdieping.height,
                                    x: modalVerdieping.x,
                                    y: modalVerdieping.y,
                                    omschrijving: modalVerdieping.omschrijving || ''
                                })
                                setEditId(modalVerdieping.id)
                                setModalOpen(false)
                            }
                        }}
                    >
                        Bewerken
                    </Button>
                    <Button
                        color="error"
                        onClick={() => {
                            if (modalVerdieping) {
                                deleteVerdieping(modalVerdieping.id)
                                setModalOpen(false)
                                onChange?.()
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