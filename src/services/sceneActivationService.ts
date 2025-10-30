import axios from "axios"
import type { Scene } from "../model/scene.ts"
import type { Control } from "../model/control.ts"

export async function activateScene(scene: Scene): Promise<void> {
    const updatePromises = scene.controls.map(async (sceneControl) => {
        try {
            const { data: control } = await axios.get<Control>(`/controls/${sceneControl.controlId}`)
            
            await axios.put<Control>(`/controls/${control.id}`, {
                ...control,
                waarde: sceneControl.waarde
            })
        } catch (error) {
            console.error(`Failed to update control ${sceneControl.controlId}:`, error)
        }
    })

    await Promise.all(updatePromises)
}

export async function resetSceneControls(scene: Scene): Promise<void> {
    const updatePromises = scene.controls.map(async (sceneControl) => {
        try {
            const { data: control } = await axios.get<Control>(`/controls/${sceneControl.controlId}`)
            
            await axios.put<Control>(`/controls/${control.id}`, {
                ...control,
                waarde: control.defaultWaarde
            })
        } catch (error) {
            console.error(`Failed to reset control ${sceneControl.controlId}:`, error)
        }
    })

    await Promise.all(updatePromises)
}

export async function resetAllControls(): Promise<void> {
    try {
        const { data: controls } = await axios.get<Control[]>('/controls')
        
        const updatePromises = controls.map(async (control) => {
            await axios.put<Control>(`/controls/${control.id}`, {
                ...control,
                waarde: control.defaultWaarde
            })
        })

        await Promise.all(updatePromises)
    } catch (error) {
        console.error('Failed to reset all controls:', error)
    }
}
