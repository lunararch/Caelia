import axios from "axios"
import type { Control } from "../../model/control.ts"

export async function getControls(kamerId?: string) {
    const url = kamerId ? `/controls?kamerId=${kamerId}` : `/controls`
    const { data: controls } = await axios.get<Control[]>(url)
    return controls
}

export async function getControl(id: string) {
    const { data: control } = await axios.get<Control>(`/controls/${id}`)
    return control
}

export async function postControl(control: Omit<Control, 'id'>) {
    const { data: newControl } = await axios.post<Control>(
        `/controls`,
        control
    )
    return newControl
}

export async function putControl(control: Control) {
    const { data: updatedControl } = await axios.put<Control>(
        `/controls/${control.id}`,
        control
    )
    return updatedControl
}

export async function deleteControl(id: string) {
    await axios.delete(`/controls/${id}`)
}
