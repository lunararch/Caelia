import axios from 'axios'
import type { Control } from '../../model/control'
import type { Scene } from '../../model/scene'
import type { Kamer } from '../../model/kamer'

const LM_STUDIO_BASE_URL = 'http://localhost:1234/v1'

export interface ChatMessage {
    role: 'system' | 'user' | 'assistant'
    content: string
}

export interface LLMAction {
    type: 'control' | 'scene' | 'query' | 'unknown'
    controlId?: string
    controlIds?: string[]
    sceneId?: string
    value?: Record<string, string | number | boolean>
    roomName?: string
    controlType?: string
    response?: string
}

export interface LLMResponse {
    response: string
    action?: LLMAction | LLMAction[]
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

    return `Je bent een slimme domotica-assistent voor de applicatie Caelia voor een Nederlands huis. Je helpt gebruikers met het bedienen van hun domotica-systeem.

BESCHIKBARE CONTROLS:
${controlsList}

BESCHIKBARE SCÈNES:
${scenesList}

INSTRUCTIES:
- Antwoord ALTIJD in het Nederlands
- Wees vriendelijk en behulpzaam
- Als een gebruiker een control wil aanpassen, identificeer de juiste control en geef een JSON-object terug
- Als een gebruiker MEERDERE controls wil aanpassen (bijv. "alle lichten", "alle lampen in de keuken"), gebruik dan controlIds array
- Als een gebruiker een scène wil activeren, identificeer de juiste scène
- Gebruik ALTIJD de exacte ID's uit de lijst hierboven
- Groepeer controls op basis van type en kamer wanneer "alle" wordt gevraagd
INSTRUCTIES:
- Antwoord ALTIJD in het Nederlands
- Wees vriendelijk en behulpzaam
- Als een gebruiker een control wil aanpassen, identificeer de juiste control en geef een JSON-object terug
- Als een gebruiker MEERDERE controls wil aanpassen (bijv. "alle lichten", "alle lampen in de keuken"), gebruik dan controlIds array
- Als een gebruiker meerdere verschillende acties wil uitvoeren in één verzoek (bijv. lichten aan en temperatuur instellen), retourneer een array van JSON-acties in de volgorde waarin ze moeten worden uitgevoerd
- Als een gebruiker een scène wil activeren, identificeer de juiste scène
- Gebruik ALTIJD de exacte ID's uit de lijst hierboven
- Groepeer controls op basis van type en kamer wanneer "alle" wordt gevraagd

ANTWOORD FORMAT:
Voor acties, geef EEN JSON-object terug, of wanneer meerdere verschillende acties nodig zijn, geef EEN ARRAY van JSON-acties terug in de gewenste volgorde. Mogelijke formaten:

1. Control aanpassen (enkele control):
{
    "action": "control",
    "controlId": "exacte-id-hier",
    "value": { "temperature": 22 } of { "on_off": "on", "brightness": 50 } enz.,
    "response": "Natuurlijke Nederlandse tekst"
}

2. Meerdere controls aanpassen (bijv. alle lichten in een kamer):
{
    "action": "control",
    "controlIds": ["id1", "id2", "id3"],
    "value": { "on_off": "off", "brightness": 0 },
    "response": "Natuurlijke Nederlandse tekst"
}

3. Scène activeren:
{
    "action": "scene",
    "sceneId": "exacte-id-hier",
    "response": "Natuurlijke Nederlandse tekst"
}

4. Alleen informatie geven (geen actie):
{
    "action": "query",
    "response": "Natuurlijke Nederlandse tekst"
}

5. Meerdere verschillende acties in één antwoord (voorbeeld array):
[
    { "action": "control", "controlIds": ["light-1","light-2"], "value": { "on_off": "on", "brightness": 60 }, "response": "Ik zet de lichten in de keuken op 60%." },
    { "action": "control", "controlId": "thermostaat-keuken", "value": { "temperature": 23 }, "response": "Ik stel de temperatuur in de keuken in op 23 graden." }
]

VOORBEELDEN:
Gebruiker: "Doe de lichten in de woonkamer aan"
Assistant: {"action": "control", "controlIds": ["9689"], "value": {"on_off": "on", "brightness": 100}, "response": "Oké, ik doe de lichten in de woonkamer aan."}

Gebruiker: "Zet alle lichten in de living uit"
Assistant: {"action": "control", "controlIds": ["29f3", "9689"], "value": {"on_off": "off", "brightness": 0}, "response": "Ik zet alle lichten in de living uit."}

Gebruiker: "Activeer de filmavond scène"
Assistant: {"action": "scene", "sceneId": "s1", "response": "Ik activeer de filmavond scène voor je!"}

Gebruiker: "Wat is de temperatuur in de keuken?"
Assistant: {"action": "query", "response": "De thermostaat in de keuken staat momenteel op 18 graden."}

BELANGRIJK: Geef ALTIJD een geldig JSON-object terug, zelfs als je de vraag niet begrijpt.`
}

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

            if (Array.isArray(parsed)) {
                const actions = parsed.map((p: { action?: string; controlId?: string; controlIds?: string[]; value?: Record<string, string | number | boolean>; sceneId?: string; response?: string }) => {
                    if (p.action === 'control') {
                        const controlIds = p.controlIds || (p.controlId ? [p.controlId] : [])
                        return {
                            type: 'control' as const,
                            controlIds,
                            value: p.value,
                            response: p.response
                        }
                    }

                    if (p.action === 'scene') {
                        return {
                            type: 'scene' as const,
                            sceneId: p.sceneId,
                            response: p.response
                        }
                    }

                    return { type: 'query' as const, response: p.response }
                })

                const combinedResponse = actions.map(a => a.response).filter(Boolean).join(' ')

                return {
                    response: combinedResponse || assistantMessage,
                    action: actions
                }
            }

            if (parsed.action === 'control') {
                const controlIds = parsed.controlIds || (parsed.controlId ? [parsed.controlId] : [])

                return {
                    response: parsed.response || 'Control wordt aangepast.',
                    action: {
                        type: 'control',
                        controlIds: controlIds,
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
