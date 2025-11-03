import { useState } from 'react'
import { useControls, useAddControl, useUpdateControl, useDeleteControl } from '../hooks/useControls.ts'
import { type Control, type ControlType } from '../model/control.ts'
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Typography,
    Alert,
    Tabs,
    Tab,
    Paper,
    Divider,
    Fab,
    FormControl,
    InputLabel,
    Select,
    CircularProgress
} from '@mui/material'
import QrCodeIcon from '@mui/icons-material/QrCode'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import ViewListIcon from '@mui/icons-material/ViewList'
import MapIcon from '@mui/icons-material/Map'
import CloseIcon from '@mui/icons-material/Close'
import { ControlCard, getControlIcon, getControlColor } from './ControlCard'
import { ControlDetailsDialog } from './ControlDetailsDialog'
import { ControlFormFields } from './ControlFormFields'
import { ControlFloorplanView, ControlTypeFilter } from './ControlFloorplanView'
import { generateUpc } from '../utils/controlHelpers'

const controlTypes: { value: ControlType; label: string; icon: React.ReactElement }[] = [
    { value: 'licht', label: 'Licht', icon: getControlIcon('licht') },
    { value: 'verwarming', label: 'Verwarming', icon: getControlIcon('verwarming') },
    { value: 'deurslot', label: 'Deurslot', icon: getControlIcon('deurslot') },
    { value: 'audio', label: 'Audio', icon: getControlIcon('audio') },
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

interface ControlsAdminProps {
    kamerId: string
    kamerWidth?: number
    kamerHeight?: number
}

export default function ControlsAdmin({ kamerId, kamerWidth = 100, kamerHeight = 100 }: ControlsAdminProps) {
    const { controls, isLoading, isError } = useControls(kamerId)
    const { addControl } = useAddControl()
    const { updateControl } = useUpdateControl()
    const { deleteControl } = useDeleteControl()

    const [activeTab, setActiveTab] = useState(0)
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
    const [formDialogOpen, setFormDialogOpen] = useState(false)
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
    const [selectedControl, setSelectedControl] = useState<Control | null>(null)
    const [filterType, setFilterType] = useState<ControlType | null>(null)
    const [validationError, setValidationError] = useState<string | null>(null)

    const validateControl = (type: ControlType, currentEditId: string | null): string | null => {
        if (!controls) return null
        
        if (type === 'audio' || type === 'verwarming') {
            const existingControl = controls.find(c => 
                c.type === type && (!currentEditId || c.id !== currentEditId)
            )
            if (existingControl) {
                return `Er kan slechts één ${type} control per kamer zijn. Er bestaat al een ${type} control genaamd "${existingControl.naam}".`
            }
        }
        return null
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        
        const error = validateControl(form.type, editId)
        if (error) {
            setValidationError(error)
            return
        }
        
        const submitForm = { ...form }

        if (!editId && submitForm.type === 'deurslot') {
            const snapOffset = Math.max(8, Math.round(Math.min(kamerWidth, kamerHeight) * 0.02))
            const leftDist = submitForm.x
            const rightDist = kamerWidth - submitForm.x
            const topDist = submitForm.y
            const bottomDist = kamerHeight - submitForm.y
            const minDist = Math.min(leftDist, rightDist, topDist, bottomDist)

            if (minDist === leftDist) {
                submitForm.x = Math.max(0, snapOffset)
            } else if (minDist === rightDist) {
                submitForm.x = Math.max(0, kamerWidth - snapOffset)
            } else if (minDist === topDist) {
                submitForm.y = Math.max(0, snapOffset)
            } else {
                submitForm.y = Math.max(0, kamerHeight - snapOffset)
            }
        }

        if (editId) {
            updateControl({ id: editId, ...submitForm })
            setEditId(null)
        } else {
            addControl(submitForm)
        }
        resetForm()
        setFormDialogOpen(false)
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
        setEditId(null)
        setValidationError(null)
    }

    const handleTypeChange = (type: ControlType) => {
        setForm(f => ({
            ...f,
            type,
            defaultWaarde: defaultValues[type],
            waarde: defaultValues[type]
        }))
        setValidationError(validateControl(type, editId))
    }

    const handleDefaultWaardeChange = (value: ControlDefaultValue) => {
        setForm(f => ({
            ...f,
            defaultWaarde: value,
            waarde: value
        }))
    }

    const handleEdit = (control: Control) => {
        setForm({
            naam: control.naam,
            type: control.type,
            upc: control.upc,
            kamerId: control.kamerId,
            x: control.x,
            y: control.y,
            omschrijving: control.omschrijving || '',
            defaultWaarde: control.defaultWaarde,
            waarde: control.waarde
        })
        setEditId(control.id)
        setValidationError(null)
        setFormDialogOpen(true)
        setDetailsDialogOpen(false)
    }

    const handleDelete = (id: string) => {
        deleteControl(id)
        setDetailsDialogOpen(false)
    }

    const openAddDialog = () => {
        resetForm()
        setFormDialogOpen(true)
    }

    const handleFloorplanClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = Math.round(e.clientX - rect.left)
        const y = Math.round(e.clientY - rect.top)
        
        setForm(f => ({ ...f, x, y }))
        setFormDialogOpen(true)
    }

    const handleControlClick = (control: Control, e: React.MouseEvent) => {
        e.stopPropagation()
        setSelectedControl(control)
        setDetailsDialogOpen(true)
    }

    if (isLoading) return <CircularProgress />
    if (isError) return <Alert severity="error">Fout bij het laden van controls</Alert>

    return (
        <Box>
            <Paper elevation={3} sx={{ mb: 3 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} centered>
                        <Tab icon={<ViewListIcon />} label="Lijst Weergave" />
                        <Tab icon={<MapIcon />} label="Plattegrond" />
                    </Tabs>
                </Box>

                <Box sx={{ p: 3 }}>
                    {activeTab === 0 && (
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
                            {controls?.map(c => (
                                <Box key={c.id}>
                                    <ControlCard 
                                        control={c} 
                                        onEdit={() => {
                                            setSelectedControl(c)
                                            setDetailsDialogOpen(true)
                                        }} 
                                    />
                                </Box>
                            ))}
                        </Box>
                    )}

                    {activeTab === 1 && (
                        <>
                            <ControlFloorplanView
                                controls={controls || []}
                                kamerWidth={kamerWidth}
                                kamerHeight={kamerHeight}
                                filterType={filterType}
                                onControlClick={handleControlClick}
                                onFloorplanClick={handleFloorplanClick}
                            />
                            <ControlTypeFilter 
                                filterType={filterType}
                                onFilterChange={setFilterType}
                            />
                        </>
                    )}
                </Box>
            </Paper>

            <Fab
                color="primary"
                aria-label="add"
                onClick={openAddDialog}
                sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1200 }}
            >
                <AddIcon />
            </Fab>

            <Dialog open={formDialogOpen} onClose={() => { setFormDialogOpen(false); resetForm(); }} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">
                            {editId ? 'Control Bewerken' : 'Nieuwe Control Toevoegen'}
                        </Typography>
                        <IconButton onClick={() => { setFormDialogOpen(false); resetForm(); }}>
                            <CloseIcon />
                        </IconButton>
                    </Stack>
                </DialogTitle>
                <Divider />
                <form onSubmit={handleSubmit}>
                    <DialogContent>
                        {validationError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {validationError}
                            </Alert>
                        )}
                        <Stack spacing={3} sx={{ mt: 1 }}>
                            <TextField
                                label="Naam"
                                value={form.naam}
                                onChange={e => setForm(f => ({ ...f, naam: e.target.value }))}
                                required
                                fullWidth
                                autoFocus
                            />
                            
                            <FormControl fullWidth required>
                                <InputLabel>Type</InputLabel>
                                <Select
                                    value={form.type}
                                    label="Type"
                                    onChange={e => handleTypeChange(e.target.value as ControlType)}
                                >
                                    {controlTypes.map(ct => (
                                        <MenuItem key={ct.value} value={ct.value}>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Box sx={{ color: getControlColor(ct.value), display: 'flex' }}>
                                                    {ct.icon}
                                                </Box>
                                                <Typography>{ct.label}</Typography>
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    UPC Code (13 cijfers)
                                </Typography>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <TextField
                                        value={form.upc}
                                        onChange={e => setForm(f => ({ ...f, upc: e.target.value }))}
                                        required
                                        fullWidth
                                        inputProps={{ maxLength: 13, pattern: '[0-9]{13}' }}
                                        placeholder="Voer 13 cijfers in"
                                    />
                                    <Button
                                        variant="outlined"
                                        onClick={() => {
                                            let attempts = 0
                                            let code = ''
                                            do {
                                                code = generateUpc()
                                                attempts++
                                            } while (controls && controls.some(c => c.upc === code) && attempts < 5)
                                            setForm(f => ({ ...f, upc: code }))
                                        }}
                                        startIcon={<QrCodeIcon />}
                                    >
                                        Genereer
                                    </Button>
                                </Stack>
                            </Box>

                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Positie in kamer
                                </Typography>
                                <Stack direction="row" spacing={2}>
                                    <TextField
                                        label="X-positie"
                                        type="number"
                                        value={form.x}
                                        onChange={e => setForm(f => ({ ...f, x: Number(e.target.value) }))}
                                        inputProps={{ min: 0, max: kamerWidth }}
                                        fullWidth
                                    />
                                    <TextField
                                        label="Y-positie"
                                        type="number"
                                        value={form.y}
                                        onChange={e => setForm(f => ({ ...f, y: Number(e.target.value) }))}
                                        inputProps={{ min: 0, max: kamerHeight }}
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
                                placeholder="Optionele beschrijving of extra informatie..."
                            />

                            <ControlFormFields
                                controlType={form.type}
                                defaultWaarde={form.defaultWaarde}
                                onDefaultWaardeChange={handleDefaultWaardeChange}
                            />
                        </Stack>
                    </DialogContent>
                    <Divider />
                    <DialogActions sx={{ p: 2 }}>
                        <Button onClick={() => { setFormDialogOpen(false); resetForm(); }}>
                            Annuleren
                        </Button>
                        <Button type="submit" variant="contained" startIcon={editId ? <EditIcon /> : <AddIcon />} disabled={!!validationError}>
                            {editId ? 'Opslaan' : 'Toevoegen'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            <ControlDetailsDialog
                open={detailsDialogOpen}
                control={selectedControl}
                onClose={() => setDetailsDialogOpen(false)}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </Box>
    )
}
