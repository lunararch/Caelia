import { useState } from 'react'
import { useVerdiepingen } from '../hooks/useVerdiepingen.ts'
import { Box, CircularProgress, Alert } from '@mui/material'
import VerdiepingenAdmin from '../components/VerdiepingenAdmin.tsx'
import KamersAdmin from '../components/KamersAdmin.tsx'
import type { Verdieping } from '../model/verdieping.ts'

export function VerdiepingenPage() {
    const { verdiepingen, isLoading, isError } = useVerdiepingen()
    const [selectedVerdieping, setSelectedVerdieping] = useState<Verdieping | null>(null)

    if (isLoading) return <CircularProgress />
    if (isError || !verdiepingen) return <Alert severity="error">Error loading verdiepingen</Alert>

    return (
        <Box display="flex" flexDirection="column" gap={{ xs: 2, sm: 3, md: 4 }} py={{ xs: 2, sm: 3 }}>
            <VerdiepingenAdmin
                onChange={() => {}}
                onSelect={(verdieping) => setSelectedVerdieping(verdieping)}
            />
            {selectedVerdieping && (
                <KamersAdmin
                    verdiepingId={selectedVerdieping.id}
                    verdiepingWidth={selectedVerdieping.width}
                    verdiepingHeight={selectedVerdieping.height}
                />
            )}
        </Box>
    )
}
