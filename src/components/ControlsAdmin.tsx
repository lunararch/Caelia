import { useState } from 'react'
import { useControls, useAddControl, useUpdateControl, useDeleteControl } from '../hooks/useControls.ts'
import { type Control, type ControlType } from '../model/control.ts'
import {
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Typography,
    Alert
} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'

const controlTypes: { value: ControlType; label: string }[] = [
    { value: 'licht', label: 'Licht' },
    { value: 'verwarming', label: 'Verwarming' },
    { value: 'deurslot', label: 'Deurslot' },
    { value: 'audio', label: 'Audio' },
]


type ControlDefaultValue =
    | { on_off: string; brightness: number }
    | { temperature: number }
    | { locked: boolean }
    | { volume: number; playlist: string }

const defaultValues: Record<ControlType, ControlDefaultValue> = {
        licht: { on_off: 'off', brightness: 100 },
        verwarming: { temperature: 16 },
        deurslot: { locked: true },
        audio: { volume: 0, playlist: 'classic' },
}

type ControlForm = Omit<Control, 'id'>

export default function ControlsAdmin({ kamerId }: { kamerId: string }) {
    const { controls, isLoading, isError } = useControls(kamerId)
    const { addControl } = useAddControl()
    const { updateControl } = useUpdateControl()
    const { deleteControl } = useDeleteControl()

    const [form, setForm] = useState<ControlForm>({
        naam: '',
        type: 'licht',
        upc: '',
        kamerId,
        x: 0,
        y: 0,
        omschrijving: '',
        defaultWaarde: defaultValues['licht'],
        waarde: defaultValues['licht']
    })
    const [editId, setEditId] = useState<string | null>(null)
    const [modalOpen, setModalOpen] = useState(false)
    const [modalControl, setModalControl] = useState<Control | null>(null)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (editId) {
            updateControl({ id: editId, ...form })
            setEditId(null)
        } else {
            addControl(form)
        }
        resetForm()
    }

    const resetForm = () => {
        setForm({
            naam: '',
            type: 'licht',
            upc: '',
            kamerId,
            x: 0,
            y: 0,
            omschrijving: '',
            defaultWaarde: defaultValues['licht'],
            waarde: defaultValues['licht']
        })
    }

    const handleTypeChange = (type: ControlType) => {
        setForm(f => ({
            ...f,
            type,
            defaultWaarde: defaultValues[type],
            waarde: defaultValues[type]
        }))
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Error loading controls</Alert>

    return (
        <Box>
            <Typography variant="h5" gutterBottom>
                Controls beheren voor deze kamer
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
                    <TextField
                        label="Type"
                        value={form.type}
                        onChange={e => handleTypeChange(e.target.value as ControlType)}
                        select
                        fullWidth
                    >
                        {controlTypes.map(ct => (
                            <MenuItem key={ct.value} value={ct.value}>
                                {ct.label}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        label="UPC"
                        value={form.upc}
                        onChange={e => setForm(f => ({ ...f, upc: e.target.value }))}
                        required
                        fullWidth
                    />
                    <Stack direction="row" spacing={2}>
                        <TextField
                            label="X"
                            type="number"
                            value={form.x}
                            onChange={e => setForm(f => ({ ...f, x: Number(e.target.value) }))}
                            inputProps={{ min: 0 }}
                            fullWidth
                        />
                        <TextField
                            label="Y"
                            type="number"
                            value={form.y}
                            onChange={e => setForm(f => ({ ...f, y: Number(e.target.value) }))}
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
                            <Button onClick={() => { setEditId(null); resetForm() }} variant="outlined">
                                Annuleren
                            </Button>
                        )}
                    </Stack>
                </Stack>
            </Box>
            <Box display="flex" gap={2} sx={{ overflowX: 'auto', py: 2 }} flexWrap="wrap">
                {controls?.map(c => (
                    <Card key={c.id} sx={{ minWidth: 250 }}>
                        <CardHeader
                            title={c.naam}
                            subheader={c.type}
                            action={
                                <IconButton
                                    onClick={() => {
                                        setModalControl(c)
                                        setModalOpen(true)
                                    }}
                                >
                                    <MoreVertIcon />
                                </IconButton>
                            }
                        />
                        <CardContent>
                            <Typography variant="body2">UPC: {c.upc}</Typography>
                            <Typography variant="body2">Positie: ({c.x}, {c.y})</Typography>
                        </CardContent>
                    </Card>
                ))}
            </Box>

            <Dialog open={modalOpen} onClose={() => setModalOpen(false)}>
                <DialogTitle>{modalControl?.naam}</DialogTitle>
                <DialogContent>
                    {modalControl && (
                        <Stack spacing={1} mt={1}>
                            <Typography><strong>Type:</strong> {modalControl.type}</Typography>
                            <Typography><strong>UPC:</strong> {modalControl.upc}</Typography>
                            <Typography><strong>Positie:</strong> ({modalControl.x}, {modalControl.y})</Typography>
                            <Typography><strong>Omschrijving:</strong> {modalControl.omschrijving}</Typography>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => {
                            if (modalControl) {
                                setForm({
                                    naam: modalControl.naam,
                                    type: modalControl.type,
                                    upc: modalControl.upc,
                                    kamerId: modalControl.kamerId,
                                    x: modalControl.x,
                                    y: modalControl.y,
                                    omschrijving: modalControl.omschrijving || '',
                                    defaultWaarde: modalControl.defaultWaarde,
                                    waarde: modalControl.waarde
                                })
                                setEditId(modalControl.id)
                                setModalOpen(false)
                            }
                        }}
                    >
                        Bewerken
                    </Button>
                    <Button
                        color="error"
                        onClick={() => {
                            if (modalControl) {
                                deleteControl(modalControl.id)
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
