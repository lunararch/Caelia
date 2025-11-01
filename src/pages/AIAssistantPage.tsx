import { useState, useEffect, useRef } from 'react'
import {
    Box,
    Card,
    CardContent,
    TextField,
    IconButton,
    Typography,
    Stack,
    Paper,
    Avatar,
    CircularProgress,
    Alert,
    Chip,
    Button,
    Snackbar
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import PersonIcon from '@mui/icons-material/Person'
import WarningIcon from '@mui/icons-material/Warning'
import { useControls, useUpdateControl } from '../hooks/useControls'
import { useScenes } from '../hooks/useScenes'
import { useKamers } from '../hooks/useKamers'
import { sendChatMessage, checkLMStudioConnection } from '../services/api/llmService'
import type { ChatMessage, LLMResponse } from '../services/api/llmService'
import { activateScene } from '../services/sceneActivationService'
import { useQueryClient } from '@tanstack/react-query'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: Date
    action?: LLMResponse['action']
}

export function AIAssistantPage() {
    const queryClient = useQueryClient()
    const { controls } = useControls()
    const { scenes } = useScenes()
    const { kamers } = useKamers()
    const { updateControl } = useUpdateControl()

    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [lmStudioAvailable, setLmStudioAvailable] = useState<boolean | null>(null)
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success'
    })

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const recognitionRef = useRef<any>(null)

    useEffect(() => {
        checkLMStudioConnection().then(setLmStudioAvailable)
    }, [])

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
            recognitionRef.current = new SpeechRecognition()
            recognitionRef.current.continuous = false
            recognitionRef.current.interimResults = false
            recognitionRef.current.lang = 'nl-NL'

            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript
                console.log('Speech recognition result:', transcript)
                setInput(transcript)
                setIsListening(false)
                
                setTimeout(() => {
                    const userMessage: Message = {
                        id: Date.now().toString(),
                        role: 'user',
                        content: transcript,
                        timestamp: new Date()
                    }
                    
                    setMessages(prev => [...prev, userMessage])
                    setInput('')
                    setIsLoading(true)
                    
                    const processMessage = async () => {
                        try {
                            const chatHistory: ChatMessage[] = messages.slice(-5).map(m => ({
                                role: m.role,
                                content: m.content
                            }))

                            chatHistory.push({
                                role: 'user',
                                content: transcript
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
                    
                    processMessage()
                }, 100) 
            }

            recognitionRef.current.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error, event)
                setIsListening(false)
                
                let errorMessage = 'Spraakherkenning mislukt. Probeer opnieuw.'
                
                switch (event.error) {
                    case 'no-speech':
                        errorMessage = 'Geen spraak gedetecteerd. Probeer het opnieuw.'
                        break
                    case 'audio-capture':
                        errorMessage = 'Geen microfoon gevonden. Controleer je apparaat.'
                        break
                    case 'not-allowed':
                        errorMessage = 'Microfoon toegang geweigerd. Sta microfoon toe in browser instellingen.'
                        break
                    case 'network':
                        errorMessage = 'Netwerkfout met Google Speech API. Web Speech API vereist een actieve internetverbinding. Controleer je verbinding of gebruik de text input.'
                        break
                    case 'aborted':
                        return
                }
                
                setSnackbar({
                    open: true,
                    message: errorMessage,
                    severity: 'error'
                })
            }

            recognitionRef.current.onend = () => {
                setIsListening(false)
            }
        }
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const toggleListening = () => {
        if (!recognitionRef.current) {
            setSnackbar({
                open: true,
                message: 'Spraakherkenning wordt niet ondersteund in deze browser. Gebruik Chrome, Edge of Safari.',
                severity: 'error'
            })
            return
        }

        if (isListening) {
            recognitionRef.current.stop()
            setIsListening(false)
        } else {
            try {
                recognitionRef.current.start()
                setIsListening(true)
                console.log('Speech recognition started')
            } catch (error) {
                console.error('Failed to start speech recognition:', error)
                setSnackbar({
                    open: true,
                    message: 'Kon spraakherkenning niet starten. Probeer de pagina te verversen.',
                    severity: 'error'
                })
            }
        }
    }

    const executeAction = async (action: LLMResponse['action']) => {
        if (!action) return

        try {
            if (action.type === 'control' && action.controlIds && action.value) {
                const controlsToUpdate = controls?.filter(c => action.controlIds?.includes(c.id)) || []
                
                if (controlsToUpdate.length === 0) {
                    throw new Error('Geen controls gevonden')
                }

                await Promise.all(
                    controlsToUpdate.map(control => 
                        updateControl({
                            ...control,
                            waarde: action.value
                        })
                    )
                )

                const message = controlsToUpdate.length === 1
                    ? `${controlsToUpdate[0].naam} succesvol aangepast!`
                    : `${controlsToUpdate.length} controls succesvol aangepast!`

                setSnackbar({
                    open: true,
                    message,
                    severity: 'success'
                })
            } else if (action.type === 'scene' && action.sceneId) {
                const scene = scenes?.find(s => s.id === action.sceneId)
                if (scene) {
                    await activateScene(scene)
                    await queryClient.invalidateQueries({ queryKey: ['controls'] })
                    setSnackbar({
                        open: true,
                        message: `Scène "${scene.naam}" succesvol geactiveerd!`,
                        severity: 'success'
                    })
                } else {
                    throw new Error('Scène niet gevonden')
                }
            }
        } catch (error) {
            console.error('Action execution error:', error)
            setSnackbar({
                open: true,
                message: 'Fout bij uitvoeren van actie.',
                severity: 'error'
            })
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

        try {
            const chatHistory: ChatMessage[] = messages.slice(-5).map(m => ({
                role: m.role,
                content: m.content
            }))

            chatHistory.push({
                role: 'user',
                content: userMessage.content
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

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendMessage()
        }
    }

    const getActionChip = (action?: LLMResponse['action']) => {
        if (!action) return null

        let label = ''
        let color: 'primary' | 'secondary' | 'success' | 'default' = 'default'

        switch (action.type) {
            case 'control':
                label = '🎛️ Control aangepast'
                color = 'primary'
                break
            case 'scene':
                label = '🎬 Scène geactiveerd'
                color = 'secondary'
                break
            case 'query':
                label = '💬 Informatief'
                color = 'default'
                break
            default:
                return null
        }

        return <Chip label={label} color={color} size="small" sx={{ mt: 1 }} />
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
                                    <Chip
                                        label="Zet alle lichten in de living uit"
                                        size="small"
                                        onClick={() => setInput('Zet alle lichten in de living uit')}
                                    />
                                    <Chip
                                        label="Doe de lichten in de woonkamer aan"
                                        size="small"
                                        onClick={() => setInput('Doe de lichten in de woonkamer aan')}
                                    />
                                    <Chip
                                        label="Activeer de filmavond scène"
                                        size="small"
                                        onClick={() => setInput('Activeer de filmavond scène')}
                                    />
                                    <Chip
                                        label="Zet de verwarming op 21 graden"
                                        size="small"
                                        onClick={() => setInput('Zet de verwarming op 21 graden')}
                                    />
                                </Stack>
                            </Box>
                        ) : (
                            <Stack spacing={2}>
                                {messages.map((message) => (
                                    <Box
                                        key={message.id}
                                        sx={{
                                            display: 'flex',
                                            flexDirection: message.role === 'user' ? 'row-reverse' : 'row',
                                            gap: 1
                                        }}
                                    >
                                        <Avatar
                                            sx={{
                                                bgcolor: message.role === 'user' ? 'primary.main' : 'secondary.main'
                                            }}
                                        >
                                            {message.role === 'user' ? <PersonIcon /> : <SmartToyIcon />}
                                        </Avatar>
                                        <Box sx={{ maxWidth: { xs: '85%', sm: '70%' } }}>
                                            <Paper
                                                sx={{
                                                    p: { xs: 1.5, sm: 2 },
                                                    bgcolor: message.role === 'user' ? 'primary.light' : 'grey.100',
                                                    color: message.role === 'user' ? 'primary.contrastText' : 'text.primary'
                                                }}
                                            >
                                                <Typography 
                                                    variant="body1" 
                                                    sx={{ 
                                                        whiteSpace: 'pre-wrap',
                                                        fontSize: { xs: '0.9rem', sm: '1rem' }
                                                    }}
                                                >
                                                    {message.content}
                                                </Typography>
                                                {message.role === 'assistant' && getActionChip(message.action)}
                                            </Paper>
                                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1, mt: 0.5 }}>
                                                {message.timestamp.toLocaleTimeString('nl-NL', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </Typography>
                                        </Box>
                                    </Box>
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
