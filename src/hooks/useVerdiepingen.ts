import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Verdieping } from "../model/verdieping.ts"
import { getVerdiepingen, getVerdieping, postVerdieping, putVerdieping, deleteVerdieping as deleteVerdiepingService } from "../services/api/verdiepingService.ts"

export function useVerdiepingen() {
    const { isLoading, isError, data: verdiepingen } = useQuery({
        queryKey: ['verdiepingen'],
        queryFn: () => getVerdiepingen()
    })

    return {
        isLoading,
        isError,
        verdiepingen,
    }
}

export function useVerdieping(id: string) {
    const { isLoading, isError, data: verdieping } = useQuery({
        queryKey: ['verdieping', id],
        queryFn: () => getVerdieping(id),
    })
    return {
        isLoading,
        isError,
        verdieping,
    }
}

export function useAddVerdieping() {
    const queryClient = useQueryClient()

    const { mutate: addVerdieping, isPending, isError, error } = useMutation({
        mutationFn: (verdieping: Omit<Verdieping, 'id'>) => postVerdieping(verdieping),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["verdiepingen"] })
        }
    })
    return { addVerdieping, isPending, isError, error }
}

export function useUpdateVerdieping() {
    const queryClient = useQueryClient()

    const { mutate: updateVerdieping, isPending, isError, error } = useMutation({
        mutationFn: (verdieping: Verdieping) => putVerdieping(verdieping),
        onSuccess: async (verdieping: Verdieping) => {
            await queryClient.invalidateQueries({ queryKey: ["verdiepingen"] })
            await queryClient.invalidateQueries({ queryKey: ["verdieping", verdieping.id] })
        }
    })
    return { updateVerdieping, isPending, isError, error }
}

export function useDeleteVerdieping() {
    const queryClient = useQueryClient()

    const { mutate: deleteVerdieping, isPending, isError, error } = useMutation({
        mutationFn: (id: string) => deleteVerdiepingService(id),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["verdiepingen"] })
        }
    })
    return { deleteVerdieping, isPending, isError, error }
}
