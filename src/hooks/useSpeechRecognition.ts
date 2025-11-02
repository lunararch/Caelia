import { useState, useEffect, useRef } from 'react'

interface SpeechRecognition extends EventTarget {
    continuous: boolean
    interimResults: boolean
    lang: string
    start(): void
    stop(): void
    abort(): void
}

interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList
    resultIndex: number
}

interface SpeechRecognitionResultList {
    length: number
    item(index: number): SpeechRecognitionResult
    [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
    isFinal: boolean
    length: number
    item(index: number): SpeechRecognitionAlternative
    [index: number]: SpeechRecognitionAlternative
}

interface SpeechRecognitionAlternative {
    transcript: string
    confidence: number
}

interface SpeechRecognitionErrorEvent extends Event {
    error: string
    message: string
}

declare global {
    interface Window {
        SpeechRecognition?: new () => SpeechRecognition
        webkitSpeechRecognition?: new () => SpeechRecognition
    }
}

export function useSpeechRecognition(
    onResult: (transcript: string) => void,
    onError?: (errorCode: string) => void
) {
    const [isListening, setIsListening] = useState(false)
    const [isSupported, setIsSupported] = useState(false)
    const recognitionRef = useRef<SpeechRecognition | null>(null)
    const onResultRef = useRef(onResult)
    const onErrorRef = useRef(onError)

    useEffect(() => {
        onResultRef.current = onResult
        onErrorRef.current = onError
    }, [onResult, onError])

    useEffect(() => {
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
        
        if (SpeechRecognitionAPI) {
            setIsSupported(true)
            const recognition = new SpeechRecognitionAPI()
            recognition.continuous = false
            recognition.interimResults = false
            recognition.lang = 'nl-NL'

            recognition.addEventListener('result', (event: Event) => {
                const e = event as SpeechRecognitionEvent
                const transcript = e.results[0][0].transcript
                onResultRef.current(transcript)
            })

            recognition.addEventListener('end', () => {
                setIsListening(false)
            })

            recognition.addEventListener('error', (event: Event) => {
                const e = event as SpeechRecognitionErrorEvent
                
                if (e.error === 'aborted') {
                    setIsListening(false)
                    return
                }
                
                console.error('Speech recognition error:', event)
                setIsListening(false)
                
                if (onErrorRef.current) {
                    onErrorRef.current(e.error)
                }
            })

            recognitionRef.current = recognition
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort()
            }
        }
    }, [])

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            try {
                recognitionRef.current.start()
                setIsListening(true)
            } catch (error) {
                console.error('Error starting speech recognition:', error)
            }
        }
    }

    const stopListening = () => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop()
            setIsListening(false)
        }
    }

    return {
        isListening,
        isSupported,
        startListening,
        stopListening
    }
}
