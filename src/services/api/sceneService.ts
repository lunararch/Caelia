import axios from "axios"
import type { Scene } from "../../model/scene.ts"

export async function getScenes() {
    const { data: scenes } = await axios.get<Scene[]>(`/scenes`)
    return scenes
}

export async function getScene(id: string) {
    const { data: scene } = await axios.get<Scene>(`/scenes/${id}`)
    return scene
}

export async function postScene(scene: Omit<Scene, 'id'>) {
    const { data: newScene } = await axios.post<Scene>(
        `/scenes`,
        scene
    )
    return newScene
}

export async function putScene(scene: Scene) {
    const { data: updatedScene } = await axios.put<Scene>(
        `/scenes/${scene.id}`,
        scene
    )
    return updatedScene
}

export async function deleteScene(id: string) {
    await axios.delete(`/scenes/${id}`)
}
