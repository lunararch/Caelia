import axios from "axios"
import type { Timeslot } from "../../model/timeslot.ts"

export async function getTimeslots() {
    const { data: timeslots } = await axios.get<Timeslot[]>(`/timeslots`)
    return timeslots
}

export async function getTimeslot(id: string) {
    const { data: timeslot } = await axios.get<Timeslot>(`/timeslots/${id}`)
    return timeslot
}

export async function getTimeslotsByScene(sceneId: string) {
    const { data: timeslots } = await axios.get<Timeslot[]>(`/timeslots?sceneId=${sceneId}`)
    return timeslots
}

export async function postTimeslot(timeslot: Omit<Timeslot, 'id'>) {
    const { data: newTimeslot } = await axios.post<Timeslot>(
        `/timeslots`,
        timeslot
    )
    return newTimeslot
}

export async function putTimeslot(timeslot: Timeslot) {
    const { data: updatedTimeslot } = await axios.put<Timeslot>(
        `/timeslots/${timeslot.id}`,
        timeslot
    )
    return updatedTimeslot
}

export async function deleteTimeslot(id: string) {
    await axios.delete(`/timeslots/${id}`)
}
