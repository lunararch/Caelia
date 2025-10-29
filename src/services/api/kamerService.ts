import axios from "axios"
import type { Kamer } from "../../model/kamer.ts"

export async function getKamers(verdiepingId?: string) {
    const url = verdiepingId ? `/kamers?verdiepingId=${verdiepingId}` : `/kamers`
    const { data: kamers } = await axios.get<Kamer[]>(url)
    return kamers
}

export async function getKamer(id: string) {
    const { data: kamer } = await axios.get<Kamer>(`/kamers/${id}`)
    return kamer
}

export async function postKamer(kamer: Omit<Kamer, 'id'>) {
    const { data: newKamer } = await axios.post<Kamer>(
        `/kamers`,
        kamer
    )
    return newKamer
}

export async function putKamer(kamer: Kamer) {
    const { data: updatedKamer } = await axios.put<Kamer>(
        `/kamers/${kamer.id}`,
        kamer
    )
    return updatedKamer
}

export async function deleteKamer(id: string) {
    await axios.delete(`/kamers/${id}`)
}
