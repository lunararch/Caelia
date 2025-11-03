import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Kamer } from "../model/kamer.ts"
import { getKamers, getKamer, postKamer, putKamer, deleteKamer as deleteKamerService } from "../services/api/kamerService.ts"
import { getControls, deleteControl as deleteControlService } from "../services/api/controlService.ts"

export function useKamers(verdiepingId?: string) {
    const { isLoading, isError, data: kamers } = useQuery({
        queryKey: verdiepingId ? ['kamers', verdiepingId] : ['kamers'],
        queryFn: () => getKamers(verdiepingId)
    })

    return {
        isLoading,
        isError,
        kamers,
    }
}

export function useKamer(id: string) {
    const { isLoading, isError, data: kamer } = useQuery({
        queryKey: ['kamer', id],
        queryFn: () => getKamer(id),
    })
    return {
        isLoading,
        isError,
        kamer,
    }
}

export function useAddKamer() {
    const queryClient = useQueryClient()

    const { mutate: addKamer, isPending, isError, error } = useMutation({
        mutationFn: (kamer: Omit<Kamer, 'id'>) => postKamer(kamer),
        onSuccess: async (kamer: Kamer) => {
            await queryClient.invalidateQueries({ queryKey: ["kamers"] })
            await queryClient.invalidateQueries({ queryKey: ["kamers", kamer.verdiepingId] })
        }
    })
    return { addKamer, isPending, isError, error }
}

export function useUpdateKamer() {
    const queryClient = useQueryClient()

    const { mutate: updateKamer, isPending, isError, error } = useMutation({
        mutationFn: (kamer: Kamer) => putKamer(kamer),
        onSuccess: async (kamer: Kamer) => {
            await queryClient.invalidateQueries({ queryKey: ["kamers"] })
            await queryClient.invalidateQueries({ queryKey: ["kamers", kamer.verdiepingId] })
            await queryClient.invalidateQueries({ queryKey: ["kamer", kamer.id] })
        }
    })
    return { updateKamer, isPending, isError, error }
}

export function useDeleteKamer() {
    const queryClient = useQueryClient()

    const { mutate: deleteKamer, isPending, isError, error } = useMutation({
        mutationFn: async (id: string) => {
            const controls = await getControls(id)
            
            if (controls && controls.length > 0) {
                await Promise.all(controls.map(control => deleteControlService(control.id)))
            }
            
            await deleteKamerService(id)
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["kamers"] })
            await queryClient.invalidateQueries({ queryKey: ["controls"] })
        }
    })
    return { deleteKamer, isPending, isError, error }
}
