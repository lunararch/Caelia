import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Control } from "../model/control.ts"
import { getControls, getControl, postControl, putControl, deleteControl as deleteControlService } from "../services/api/controlService.ts"

export function useControls(kamerId?: string) {
    const { isLoading, isError, data: controls } = useQuery({
        queryKey: kamerId ? ['controls', kamerId] : ['controls'],
        queryFn: () => getControls(kamerId)
    })

    return {
        isLoading,
        isError,
        controls,
    }
}

export function useControl(id: string) {
    const { isLoading, isError, data: control } = useQuery({
        queryKey: ['control', id],
        queryFn: () => getControl(id),
    })
    return {
        isLoading,
        isError,
        control,
    }
}

export function useAddControl() {
    const queryClient = useQueryClient()

    const { mutate: addControl, isPending, isError, error } = useMutation({
        mutationFn: (control: Omit<Control, 'id'>) => postControl(control),
        onSuccess: async (control: Control) => {
            await queryClient.invalidateQueries({ queryKey: ["controls"] })
            await queryClient.invalidateQueries({ queryKey: ["controls", control.kamerId] })
        }
    })
    return { addControl, isPending, isError, error }
}

export function useUpdateControl() {
    const queryClient = useQueryClient()

    const { mutate: updateControl, isPending, isError, error } = useMutation({
        mutationFn: (control: Control) => putControl(control),
        onSuccess: async (control: Control) => {
            await queryClient.invalidateQueries({ queryKey: ["controls"] })
            await queryClient.invalidateQueries({ queryKey: ["controls", control.kamerId] })
            await queryClient.invalidateQueries({ queryKey: ["control", control.id] })
        }
    })

    const { mutateAsync: updateControlAsync } = useMutation({
        mutationFn: (control: Control) => putControl(control)
    })

    return { updateControl, updateControlAsync, isPending, isError, error }
}

export function useDeleteControl() {
    const queryClient = useQueryClient()

    const { mutate: deleteControl, isPending, isError, error } = useMutation({
        mutationFn: (id: string) => deleteControlService(id),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["controls"] })
        }
    })
    return { deleteControl, isPending, isError, error }
}
