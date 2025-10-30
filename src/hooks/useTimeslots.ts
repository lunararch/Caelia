import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Timeslot } from "../model/timeslot.ts"
import { getTimeslots, getTimeslot, getTimeslotsByScene, postTimeslot, putTimeslot, deleteTimeslot as deleteTimeslotService } from "../services/api/timeslotService.ts"

export function useTimeslots() {
    const { isLoading, isError, data: timeslots } = useQuery({
        queryKey: ['timeslots'],
        queryFn: () => getTimeslots()
    })

    return {
        isLoading,
        isError,
        timeslots,
    }
}

export function useTimeslot(id: string) {
    const { isLoading, isError, data: timeslot } = useQuery({
        queryKey: ['timeslot', id],
        queryFn: () => getTimeslot(id),
    })
    return {
        isLoading,
        isError,
        timeslot,
    }
}

export function useTimeslotsByScene(sceneId: string) {
    const { isLoading, isError, data: timeslots } = useQuery({
        queryKey: ['timeslots', 'scene', sceneId],
        queryFn: () => getTimeslotsByScene(sceneId),
    })
    return {
        isLoading,
        isError,
        timeslots,
    }
}

export function useAddTimeslot() {
    const queryClient = useQueryClient()

    const { mutate: addTimeslot, isPending, isError, error } = useMutation({
        mutationFn: (timeslot: Omit<Timeslot, 'id'>) => postTimeslot(timeslot),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["timeslots"] })
        }
    })
    return { addTimeslot, isPending, isError, error }
}

export function useUpdateTimeslot() {
    const queryClient = useQueryClient()

    const { mutate: updateTimeslot, isPending, isError, error } = useMutation({
        mutationFn: (timeslot: Timeslot) => putTimeslot(timeslot),
        onSuccess: async (timeslot: Timeslot) => {
            await queryClient.invalidateQueries({ queryKey: ["timeslots"] })
            await queryClient.invalidateQueries({ queryKey: ["timeslot", timeslot.id] })
        }
    })
    return { updateTimeslot, isPending, isError, error }
}

export function useDeleteTimeslot() {
    const queryClient = useQueryClient()

    const { mutate: deleteTimeslot, isPending, isError, error } = useMutation({
        mutationFn: (id: string) => deleteTimeslotService(id),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["timeslots"] })
        }
    })
    return { deleteTimeslot, isPending, isError, error }
}
