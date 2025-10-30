import type { ControlValue } from './control'

export interface SceneControl {
    controlId: string;
    waarde: ControlValue;
}

export interface Scene {
    id: string;
    naam: string;
    kamerId: string;
    controls: SceneControl[];
    image?: string;
    omschrijving?: string;
}
