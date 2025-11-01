import type { Scene, SceneControl } from '../model/scene'
import type { Control, ControlValue } from '../model/control'

export interface SceneForm {
    naam: string
    kamerIds: string[]
    controls: SceneControl[]
    image: string
    omschrijving: string
}

export const createEmptySceneForm = (): SceneForm => ({
    naam: '',
    kamerIds: [],
    controls: [],
    image: '',
    omschrijving: ''
})

export const sceneToForm = (scene: Scene): SceneForm => ({
    naam: scene.naam,
    kamerIds: scene.kamerIds,
    controls: scene.controls,
    image: scene.image || '',
    omschrijving: scene.omschrijving || ''
})

export const filterScenesByUser = (scenes: Scene[] | undefined, username?: string) => {
    if (!scenes) return { globalScenes: [], personalScenes: [] }
    
    return {
        globalScenes: scenes.filter(s => s.isGlobal !== false),
        personalScenes: scenes.filter(s => s.isGlobal === false && s.createdBy === username)
    }
}

export const getControlsForScene = (
    controls: Control[] | undefined,
    selectedKamerIds: string[]
): Control[] => {
    if (!controls) return []
    return controls.filter(c => selectedKamerIds.includes(c.kamerId))
}

export const getDefaultControlValue = (control: Control): ControlValue => {
    return control.defaultWaarde || control.waarde
}
