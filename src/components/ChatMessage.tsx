import { Box, Paper, Avatar, Typography, Chip } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import PersonIcon from '@mui/icons-material/Person'
import type { LLMResponse } from '../services/api/llmService'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: Date
    action?: LLMResponse['action']
}

interface ChatMessageProps {
    message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
    const isUser = message.role === 'user'

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                mb: 2
            }}
        >
            {!isUser && (
                <Avatar
                    sx={{
                        bgcolor: 'primary.main',
                        mr: 1,
                        width: { xs: 32, sm: 40 },
                        height: { xs: 32, sm: 40 }
                    }}
                >
                    <SmartToyIcon sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }} />
                </Avatar>
            )}
            <Box sx={{ maxWidth: { xs: '85%', sm: '70%' } }}>
                <Paper
                    elevation={1}
                    sx={{
                        p: { xs: 1.5, sm: 2 },
                        bgcolor: isUser ? 'primary.main' : 'background.paper',
                        color: isUser ? 'primary.contrastText' : 'text.primary',
                        borderRadius: 2,
                        fontSize: { xs: '0.9rem', sm: '1rem' }
                    }}
                >
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                        {message.content}
                    </Typography>
                    {message.action && (
                        <Box sx={{ mt: 1 }}>
                            {(() => {
                                const act = message.action

                                if (Array.isArray(act)) {
                                    const hasControl = act.some(a => a.type === 'control')
                                    const hasScene = act.some(a => a.type === 'scene')
                                    const allQuery = act.every(a => a.type === 'query')

                                    const label = hasControl && hasScene
                                        ? 'Acties uitgevoerd'
                                        : hasControl
                                        ? 'Controls aangepast'
                                        : hasScene
                                        ? 'Scènes geactiveerd'
                                        : 'Informatief'

                                    return (
                                        <Chip
                                            label={label}
                                            size="small"
                                            color={allQuery ? 'default' : 'success'}
                                            sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                                        />
                                    )
                                }

                                return (
                                    <Chip
                                        label={
                                            act.type === 'control'
                                                ? 'Control aangepast'
                                                : act.type === 'scene'
                                                ? 'Scène geactiveerd'
                                                : 'Informatief'
                                        }
                                        size="small"
                                        color={act.type === 'query' ? 'default' : 'success'}
                                        sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                                    />
                                )
                            })()}
                        </Box>
                    )}
                </Paper>
                <Typography
                    variant="caption"
                    sx={{
                        display: 'block',
                        mt: 0.5,
                        ml: isUser ? 'auto' : 0,
                        textAlign: isUser ? 'right' : 'left',
                        color: 'text.secondary',
                        fontSize: { xs: '0.65rem', sm: '0.75rem' }
                    }}
                >
                    {message.timestamp.toLocaleTimeString('nl-NL', {
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                </Typography>
            </Box>
            {isUser && (
                <Avatar
                    sx={{
                        bgcolor: 'secondary.main',
                        ml: 1,
                        width: { xs: 32, sm: 40 },
                        height: { xs: 32, sm: 40 }
                    }}
                >
                    <PersonIcon sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }} />
                </Avatar>
            )}
        </Box>
    )
}
