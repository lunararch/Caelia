import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Scene } from "../model/scene.ts"
import { getScenes, getScene, postScene, putScene, deleteScene as deleteSceneService } from "../services/api/sceneService.ts"

export function useScenes() {
    const { isLoading, isError, data: scenes } = useQuery({
        queryKey: ['scenes'],
        queryFn: () => getScenes()
    })

    return {
        isLoading,
        isError,
        scenes,
    }
}

export function useScene(id: string) {
    const { isLoading, isError, data: scene } = useQuery({
        queryKey: ['scene', id],
        queryFn: () => getScene(id),
    })
    return {
        isLoading,
        isError,
        scene,
    }
}

export function useAddScene() {
    const queryClient = useQueryClient()

    const { mutate: addScene, isPending, isError, error } = useMutation({
        mutationFn: (scene: Omit<Scene, 'id'>) => postScene(scene),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["scenes"] })
        }
    })
    return { addScene, isPending, isError, error }
}

export function useUpdateScene() {
    const queryClient = useQueryClient()

    const { mutate: updateScene, isPending, isError, error } = useMutation({
        mutationFn: (scene: Scene) => putScene(scene),
        onSuccess: async (scene: Scene) => {
            await queryClient.invalidateQueries({ queryKey: ["scenes"] })
            await queryClient.invalidateQueries({ queryKey: ["scene", scene.id] })
        }
    })
    return { updateScene, isPending, isError, error }
}

export function useDeleteScene() {
    const queryClient = useQueryClient()

    const { mutate: deleteScene, isPending, isError, error } = useMutation({
        mutationFn: (id: string) => deleteSceneService(id),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["scenes"] })
        }
    })
    return { deleteScene, isPending, isError, error }
}
