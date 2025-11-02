import { useState, useRef, useEffect } from 'react'
import {
    Box,
    Typography,
    Card,
    CardContent,
    TextField,
    IconButton,
    Stack,
    Paper,
    CircularProgress,
    Alert,
    Snackbar,
    Button,
    Chip,
    Avatar
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import WarningIcon from '@mui/icons-material/Warning'
import { useControls, useUpdateControl } from '../hooks/useControls'
import { useScenes } from '../hooks/useScenes'
import { useKamers } from '../hooks/useKamers'
import { checkLMStudioConnection, sendChatMessage, type ChatMessage } from '../services/api/llmService'
import type { LLMResponse } from '../services/api/llmService'
import { useQueryClient } from '@tanstack/react-query'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { ChatMessage as ChatMessageComponent } from '../components/ChatMessage'
import { executeAIAction, getSpeechErrorMessage, exampleQuestions } from '../utils/aiAssistantHelpers'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: Date
    action?: LLMResponse['action']
}

interface SnackbarState {
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
}

export function AIAssistantPage() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [lmStudioAvailable, setLmStudioAvailable] = useState<boolean | null>(null)
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        open: false,
        message: '',
        severity: 'info'
    })
    
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const queryClient = useQueryClient()
    
    const { controls } = useControls()
    const { scenes } = useScenes()
    const { kamers } = useKamers()
    const { updateControl } = useUpdateControl()

    useEffect(() => {
        checkLMStudioConnection().then(setLmStudioAvailable)
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSpeechResult = async (transcript: string) => {
        if (!transcript.trim() || isLoading) return

        setInput('')

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: transcript,
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMessage])
        setIsLoading(true)

        setTimeout(() => {
            processAIMessage(userMessage.content)
        }, 100)
    }

    const handleSpeechError = (errorCode: string) => {
        const errorMessage = getSpeechErrorMessage(errorCode)
        if (errorMessage) {
            setSnackbar({
                open: true,
                message: errorMessage,
                severity: 'error'
            })
        }
    }

    const { isListening, isSupported, startListening, stopListening } = useSpeechRecognition(
        handleSpeechResult,
        handleSpeechError
    )

    const toggleListening = () => {
        if (!isSupported) {
            setSnackbar({
                open: true,
                message: 'Spraakherkenning wordt niet ondersteund in deze browser. Gebruik Chrome, Edge of Safari.',
                severity: 'error'
            })
            return
        }

        if (isListening) {
            stopListening()
        } else {
            startListening()
        }
    }

    const executeAction = async (action: LLMResponse['action']) => {
        try {
            const message = await executeAIAction(
                action,
                controls,
                scenes,
                async (control) => {
                    updateControl(control)
                },
                () => queryClient.invalidateQueries({ queryKey: ['controls'] })
            )
            
            setSnackbar({
                open: true,
                message,
                severity: 'success'
            })
        } catch (error: any) {
            console.error('Action execution error:', error)
            setSnackbar({
                open: true,
                message: error.message || 'Fout bij uitvoeren van actie.',
                severity: 'error'
            })
        }
    }

    const processAIMessage = async (content: string) => {
        try {
            const chatHistory: ChatMessage[] = messages.slice(-5).map(m => ({
                role: m.role,
                content: m.content
            }))

            chatHistory.push({
                role: 'user',
                content
            })

            const llmResponse = await sendChatMessage(chatHistory, controls, scenes, kamers)

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: llmResponse.response,
                timestamp: new Date(),
                action: llmResponse.action
            }

            setMessages(prev => [...prev, assistantMessage])

            if (llmResponse.action && (llmResponse.action.type === 'control' || llmResponse.action.type === 'scene')) {
                await executeAction(llmResponse.action)
            }
        } catch (error: any) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: error.message || 'Sorry, er is iets misgegaan. Probeer het opnieuw.',
                timestamp: new Date()
            }
            setMessages(prev => [...prev, errorMessage])
        } finally {
            setIsLoading(false)
        }
    }

    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        await processAIMessage(userMessage.content)
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendMessage()
        }
    }

    return (
        <Box>
            <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
                AI Assistent
            </Typography>

            {lmStudioAvailable === false && (
                <Alert severity="warning" sx={{ mb: 3 }} icon={<WarningIcon />}>
                    <Typography variant="body2" fontWeight="bold">
                        LMStudio is niet bereikbaar
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        Zorg ervoor dat LMStudio draait op <code>localhost:1234</code> met een geladen model.
                    </Typography>
                    <Button
                        size="small"
                        variant="outlined"
                        sx={{ mt: 1 }}
                        onClick={() => checkLMStudioConnection().then(setLmStudioAvailable)}
                    >
                        Opnieuw proberen
                    </Button>
                </Alert>
            )}

            {lmStudioAvailable === true && (
                <Alert severity="success" sx={{ mb: 3 }}>
                    ✅ LMStudio verbonden - Je kunt de AI assistent gebruiken!
                </Alert>
            )}

            <Card sx={{ maxWidth: 900, mx: 'auto' }}>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                    <Paper
                        variant="outlined"
                        sx={{
                            height: { xs: 400, sm: 500, md: 500 },
                            overflowY: 'auto',
                            p: { xs: 1, sm: 2 },
                            mb: 2,
                            bgcolor: 'background.default'
                        }}
                    >
                        {messages.length === 0 ? (
                            <Box sx={{ textAlign: 'center', mt: { xs: 5, sm: 10 } }}>
                                <SmartToyIcon sx={{ fontSize: { xs: 48, sm: 60 }, color: 'text.secondary', mb: 2 }} />
                                <Typography variant="h6" color="text.secondary" sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
                                    Hoe kan ik je helpen?
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, px: { xs: 2, sm: 0 } }}>
                                    Vraag me om lichten te bedienen, scènes te activeren, of stel vragen over je huis.
                                </Typography>
                                <Stack spacing={1} sx={{ mt: 3, maxWidth: 500, mx: 'auto' }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Voorbeelden:
                                    </Typography>
                                    {exampleQuestions.map((question, index) => (
                                        <Chip
                                            key={index}
                                            label={question}
                                            size="small"
                                            onClick={() => setInput(question)}
                                        />
                                    ))}
                                </Stack>
                            </Box>
                        ) : (
                            <Stack spacing={2}>
                                {messages.map((message) => (
                                    <ChatMessageComponent key={message.id} message={message} />
                                ))}
                                {isLoading && (
                                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                        <Avatar sx={{ bgcolor: 'secondary.main', width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                                            <SmartToyIcon />
                                        </Avatar>
                                        <Paper sx={{ p: 2 }}>
                                            <CircularProgress size={20} />
                                        </Paper>
                                    </Box>
                                )}
                                <div ref={messagesEndRef} />
                            </Stack>
                        )}
                    </Paper>

                    <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }}>
                        <TextField
                            fullWidth
                            multiline
                            maxRows={3}
                            size="small"
                            placeholder="Typ je vraag of opdracht hier..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            disabled={isLoading || lmStudioAvailable === false}
                            sx={{
                                '& .MuiInputBase-input': {
                                    fontSize: { xs: '0.9rem', sm: '1rem' }
                                }
                            }}
                        />
                        <IconButton
                            color={isListening ? 'error' : 'default'}
                            onClick={toggleListening}
                            disabled={isLoading || lmStudioAvailable === false}
                            title={isListening ? 'Stop opnemen' : 'Spraak invoer'}
                            size="small"
                            sx={{
                                width: { xs: 36, sm: 40 },
                                height: { xs: 36, sm: 40 }
                            }}
                        >
                            {isListening ? <MicOffIcon sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }} /> : <MicIcon sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }} />}
                        </IconButton>
                        <IconButton
                            color="primary"
                            onClick={handleSendMessage}
                            disabled={!input.trim() || isLoading || lmStudioAvailable === false}
                            size="small"
                            sx={{
                                width: { xs: 36, sm: 40 },
                                height: { xs: 36, sm: 40 }
                            }}
                        >
                            <SendIcon sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }} />
                        </IconButton>
                    </Stack>

                    {isListening && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                            🎤 Luisteren... Spreek nu!
                        </Alert>
                    )}
                </CardContent>
            </Card>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    )
}
