import axios from "axios"
import type { Verdieping } from "../../model/verdieping.ts"

export async function getVerdiepingen() {
    const { data: verdiepingen } = await axios.get<Verdieping[]>(`/verdiepingen`)
    return verdiepingen
}

export async function getVerdieping(id: string) {
    const { data: verdieping } = await axios.get<Verdieping>(`/verdiepingen/${id}`)
    return verdieping
}

export async function postVerdieping(verdieping: Omit<Verdieping, 'id'>) {
    const { data: newVerdieping } = await axios.post<Verdieping>(
        `/verdiepingen`,
        verdieping
    )
    return newVerdieping
}

export async function putVerdieping(verdieping: Verdieping) {
    const { data: updatedVerdieping } = await axios.put<Verdieping>(
        `/verdiepingen/${verdieping.id}`,
        verdieping
    )
    return updatedVerdieping
}

export async function deleteVerdieping(id: string) {
    await axios.delete(`/verdiepingen/${id}`)
}
