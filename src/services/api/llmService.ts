import axios from 'axios'
import type { Control } from '../../model/control'
import type { Scene } from '../../model/scene'
import type { Kamer } from '../../model/kamer'

const LM_STUDIO_BASE_URL = 'http://localhost:1234/v1'

export interface ChatMessage {
    role: 'system' | 'user' | 'assistant'
    content: string
}

export interface LLMResponse {
    response: string
    action?: {
        type: 'control' | 'scene' | 'query' | 'unknown'
        controlId?: string
        sceneId?: string
        value?: any
        roomName?: string
        controlType?: string
    }
}

export function buildSystemPrompt(
    controls: Control[] | undefined,
    scenes: Scene[] | undefined,
    kamers: Kamer[] | undefined
): string {
    const controlsList = controls?.map(c => {
        const kamer = kamers?.find(k => k.id === c.kamerId)
        return `- ${c.naam} (ID: ${c.id}, Type: ${c.type}, Kamer: ${kamer?.naam || 'Onbekend'}, Huidige waarde: ${JSON.stringify(c.waarde)})`
    }).join('\n') || 'Geen controls beschikbaar'

    const scenesList = scenes?.map(s => 
        `- ${s.naam} (ID: ${s.id}): ${s.omschrijving || 'Geen omschrijving'}`
    ).join('\n') || 'Geen scènes beschikbaar'

    return `Je bent een slimme domotica-assistent voor een Nederlands huis. Je helpt gebruikers met het bedienen van hun domotica-systeem.

BESCHIKBARE CONTROLS:
${controlsList}

BESCHIKBARE SCÈNES:
${scenesList}

INSTRUCTIES:
- Antwoord ALTIJD in het Nederlands
- Wees vriendelijk en behulpzaam
- Als een gebruiker een control wil aanpassen, identificeer de juiste control en geef een JSON-object terug
- Als een gebruiker een scène wil activeren, identificeer de juiste scène
- Gebruik ALTIJD de exacte ID's uit de lijst hierboven

ANTWOORD FORMAT:
Voor acties, geef een JSON-object terug in deze formats:

1. Control aanpassen:
{
  "action": "control",
  "controlId": "exacte-id-hier",
  "value": { "temperature": 22 } of { "on_off": "on", "brightness": 50 } enz.,
  "response": "Natuurlijke Nederlandse tekst"
}

2. Scène activeren:
{
  "action": "scene",
  "sceneId": "exacte-id-hier",
  "response": "Natuurlijke Nederlandse tekst"
}

3. Alleen informatie geven (geen actie):
{
  "action": "query",
  "response": "Natuurlijke Nederlandse tekst"
}

VOORBEELDEN:
Gebruiker: "Doe de lichten in de woonkamer aan"
Assistant: {"action": "control", "controlId": "9689", "value": {"on_off": "on", "brightness": 100}, "response": "Oké, ik doe de lichten in de woonkamer aan."}

Gebruiker: "Activeer de filmavond scène"
Assistant: {"action": "scene", "sceneId": "s1", "response": "Ik activeer de filmavond scène voor je!"}

Gebruiker: "Wat is de temperatuur in de keuken?"
Assistant: {"action": "query", "response": "De thermostaat in de keuken staat momenteel op 18 graden."}

BELANGRIJK: Geef ALTIJD een geldig JSON-object terug, zelfs als je de vraag niet begrijpt.`
}

/**
 * Send a chat message to LMStudio and get a response
 */
export async function sendChatMessage(
    messages: ChatMessage[],
    controls?: Control[],
    scenes?: Scene[],
    kamers?: Kamer[]
): Promise<LLMResponse> {
    try {
        const systemPrompt = buildSystemPrompt(controls, scenes, kamers)
        const fullMessages: ChatMessage[] = [
            { role: 'system', content: systemPrompt },
            ...messages
        ]

        const response = await axios.post(`${LM_STUDIO_BASE_URL}/chat/completions`, {
            model: 'local-model',
            messages: fullMessages,
            temperature: 0.7,
            max_tokens: 500,
            stream: false
        })

        const assistantMessage = response.data.choices[0].message.content
        
        try {
            const parsed = JSON.parse(assistantMessage)
            
            if (parsed.action === 'control') {
                return {
                    response: parsed.response || 'Control wordt aangepast.',
                    action: {
                        type: 'control',
                        controlId: parsed.controlId,
                        value: parsed.value
                    }
                }
            } else if (parsed.action === 'scene') {
                return {
                    response: parsed.response || 'Scène wordt geactiveerd.',
                    action: {
                        type: 'scene',
                        sceneId: parsed.sceneId
                    }
                }
            } else {
                return {
                    response: parsed.response || assistantMessage,
                    action: { type: 'query' }
                }
            }
        } catch {
            return {
                response: assistantMessage,
                action: { type: 'unknown' }
            }
        }
    } catch (error) {
        console.error('LLM API Error:', error)
        
        if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
            throw new Error('LMStudio is niet bereikbaar. Zorg ervoor dat LMStudio draait op localhost:1234.')
        }
        
        throw new Error('Fout bij communicatie met de AI assistent.')
    }
}

export async function checkLMStudioConnection(): Promise<boolean> {
    try {
        await axios.get(`${LM_STUDIO_BASE_URL}/models`, { timeout: 2000 })
        return true
    } catch {
        return false
    }
}
