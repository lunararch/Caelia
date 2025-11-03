import type { LLMResponse } from '../services/api/llmService'
import type { Control } from '../model/control'
import type { Scene } from '../model/scene'
import { activateScene } from '../services/sceneActivationService'

export async function executeAIAction(
    action: LLMResponse['action'],
    controls: Control[] | undefined,
    scenes: Scene[] | undefined,
    updateControl: (control: Control) => Promise<void>,
    invalidateQueries: () => Promise<void>
): Promise<string> {
    if (!action) {
        throw new Error('Geen actie opgegeven')
    }
    if (Array.isArray(action)) {
        const results: string[] = []

        for (const act of action) {
            if (act.type === 'control' && act.controlIds && act.value) {
                const controlsToUpdate = controls?.filter(c => act.controlIds?.includes(c.id)) || []

                if (controlsToUpdate.length === 0) {
                    results.push('Geen controls gevonden voor de gevraagde actie')
                    continue
                }

                await Promise.all(
                    controlsToUpdate.map(control => 
                        updateControl({
                            ...control,
                            waarde: act.value
                        })
                    )
                )

                results.push(
                    controlsToUpdate.length === 1
                        ? `${controlsToUpdate[0].naam} succesvol aangepast!`
                        : `${controlsToUpdate.length} controls succesvol aangepast!`
                )
            } else if (act.type === 'scene' && act.sceneId) {
                const scene = scenes?.find(s => s.id === act.sceneId)
                if (!scene) {
                    results.push('Scène niet gevonden')
                    continue
                }

                await activateScene(scene)
                results.push(`Scène "${scene.naam}" succesvol geactiveerd!`)
            } else if (act.type === 'query') {
                if (act.response) results.push(act.response)
            } else {
                results.push('Onbekend actie type')
            }
        }

        await invalidateQueries()

        return results.filter(Boolean).join(' ')
    }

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

        return controlsToUpdate.length === 1
            ? `${controlsToUpdate[0].naam} succesvol aangepast!`
            : `${controlsToUpdate.length} controls succesvol aangepast!`
    } 
    
    if (action.type === 'scene' && action.sceneId) {
        const scene = scenes?.find(s => s.id === action.sceneId)
        if (!scene) {
            throw new Error('Scène niet gevonden')
        }

        await activateScene(scene)
        await invalidateQueries()
        
        return `Scène "${scene.naam}" succesvol geactiveerd!`
    }

    throw new Error('Onbekend actie type')
}

export function getSpeechErrorMessage(errorCode: string): string {
    switch (errorCode) {
        case 'no-speech':
            return 'Geen spraak gedetecteerd. Probeer het opnieuw.'
        case 'audio-capture':
            return 'Geen microfoon gevonden. Controleer je apparaat.'
        case 'not-allowed':
            return 'Microfoon toegang geweigerd. Sta microfoon toe in browser instellingen.'
        case 'network':
            return 'Netwerkfout met Google Speech API. Web Speech API vereist een actieve internetverbinding. Controleer je verbinding of gebruik de text input.'
        case 'aborted':
            return ''
        default:
            return 'Spraakherkenning mislukt. Probeer opnieuw.'
    }
}

export const exampleQuestions = [
    'Zet alle lichten in de living uit',
    'Doe de lichten in de woonkamer aan',
    'Activeer de filmavond scène',
    'Zet de verwarming op 21 graden'
]
