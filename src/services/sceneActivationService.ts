import axios from "axios"
import type { Scene } from "../model/scene.ts"
import type { Control } from "../model/control.ts"

export async function activateScene(scene: Scene): Promise<void> {
    console.log('Activating scene:', scene.naam, 'with controls:', scene.controls);
    
    const updatePromises = scene.controls.map(async (sceneControl) => {
        try {
            console.log(`Fetching control ${sceneControl.controlId}...`);
            const { data: control } = await axios.get<Control>(`/controls/${sceneControl.controlId}`)
            
            console.log(`Updating control ${control.naam} from`, control.waarde, 'to', sceneControl.waarde);
            await axios.put<Control>(`/controls/${control.id}`, {
                ...control,
                waarde: sceneControl.waarde
            })
            console.log(`Successfully updated control ${control.naam}`);
        } catch (error) {
            console.error(`Failed to update control ${sceneControl.controlId}:`, error)
            throw error; // Re-throw to let caller know something failed
        }
    })

    await Promise.all(updatePromises)
    console.log('Scene activation complete');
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
