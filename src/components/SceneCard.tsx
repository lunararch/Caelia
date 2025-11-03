import {
    Card,
    CardContent,
    CardMedia,
    CardActions,
    Typography,
    IconButton,
    Button,
    Stack,
    Chip,
    Avatar,
    Box
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import PublicIcon from '@mui/icons-material/Public'
import PersonIcon from '@mui/icons-material/Person'
import type { Scene } from '../model/scene'

interface SceneCardProps {
    scene: Scene
    isActive: boolean
    isActivating: boolean
    canEdit: boolean
    onActivate: (scene: Scene) => void
    onEdit?: (scene: Scene) => void
    onDelete?: (scene: Scene) => void
}

export function SceneCard({
    scene,
    isActive,
    isActivating,
    canEdit,
    onActivate,
    onEdit,
    onDelete
}: SceneCardProps) {
    return (
        <Card 
            elevation={isActive ? 8 : 2}
            sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                border: isActive ? '3px solid' : 'none',
                borderColor: 'success.main',
                transition: 'all 0.3s'
            }}
        >
            {scene.image ? (
                <CardMedia
                    component="img"
                    height="140"
                    image={scene.image}
                    alt={scene.naam}
                    sx={{ objectFit: 'cover' }}
                />
            ) : (
                <Box 
                    sx={{ 
                        height: 140, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        bgcolor: 'primary.light',
                        color: 'primary.contrastText'
                    }}
                >
                    <Avatar sx={{ width: 60, height: 60, fontSize: '1.5rem', bgcolor: 'primary.main' }}>
                        {scene.naam.substring(0, 2).toUpperCase()}
                    </Avatar>
                </Box>
            )}
            <CardContent sx={{ flexGrow: 1, p: { xs: 2, sm: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                    <Typography 
                        variant="h6" 
                        component="h3" 
                        sx={{ 
                            flexGrow: 1,
                            fontSize: { xs: '1rem', sm: '1.25rem' }
                        }}
                    >
                        {scene.naam}
                    </Typography>
                    <Avatar 
                        sx={{ 
                            width: { xs: 24, sm: 32 }, 
                            height: { xs: 24, sm: 32 }, 
                            bgcolor: scene.isGlobal !== false ? 'primary.main' : 'secondary.main' 
                        }}
                    >
                        {scene.isGlobal !== false ? <PublicIcon sx={{ fontSize: { xs: '0.875rem', sm: '1.25rem' } }} /> : <PersonIcon sx={{ fontSize: { xs: '0.875rem', sm: '1.25rem' } }} />}
                    </Avatar>
                </Box>
                
                {scene.omschrijving && (
                    <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        sx={{ 
                            mb: 2,
                            fontSize: { xs: '0.8rem', sm: '0.875rem' }
                        }}
                    >
                        {scene.omschrijving}
                    </Typography>
                )}
                
                <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.5}>
                    <Chip 
                        label={`${scene.controls.length} control${scene.controls.length !== 1 ? 's' : ''}`} 
                        size="small" 
                        variant="outlined"
                        sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }}
                    />
                    <Chip 
                        label={`${scene.kamerIds.length} kamer${scene.kamerIds.length !== 1 ? 's' : ''}`} 
                        size="small" 
                        variant="outlined"
                        sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }}
                    />
                    {scene.isGlobal === false && scene.createdBy && (
                        <Chip 
                            label={scene.createdBy} 
                            size="small" 
                            color="secondary"
                            sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }}
                        />
                    )}
                </Stack>

                {isActive && (
                    <Chip 
                        label="ACTIEF" 
                        color="success" 
                        size="small" 
                        sx={{ mt: 1, fontWeight: 'bold', fontSize: { xs: '0.7rem', sm: '0.8125rem' } }}
                    />
                )}
            </CardContent>
            <CardActions sx={{ justifyContent: 'space-between', px: { xs: 1, sm: 2 }, pb: { xs: 1, sm: 2 } }}>
                <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    startIcon={isActivating ? <></> : <PlayArrowIcon />}
                    onClick={() => onActivate(scene)}
                    disabled={isActivating || isActive}
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >
                    {isActivating ? 'Activeren...' : isActive ? 'Actief' : 'Activeer'}
                </Button>
                {canEdit && (
                    <Stack direction="row" spacing={0.5}>
                        <IconButton 
                            size="small" 
                            onClick={() => onEdit?.(scene)}
                            sx={{
                                width: { xs: 32, sm: 40 },
                                height: { xs: 32, sm: 40 }
                            }}
                        >
                            <EditIcon sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }} />
                        </IconButton>
                        <IconButton 
                            size="small" 
                            color="error" 
                            onClick={() => onDelete?.(scene)}
                            sx={{
                                width: { xs: 32, sm: 40 },
                                height: { xs: 32, sm: 40 }
                            }}
                        >
                            <DeleteIcon sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }} />
                        </IconButton>
                    </Stack>
                )}
            </CardActions>
        </Card>
    )
}
