import type { ControlValue } from './control'

export interface SceneControl {
    controlId: string;
    waarde: ControlValue;
}

export interface Scene {
    id: string;
    naam: string;
    kamerIds: string[];
    controls: SceneControl[];
    image?: string;
    omschrijving?: string;
    isGlobal?: boolean; // true for admin global scenes, false/undefined for user personal scenes
    createdBy?: string; // username of the user who created the scene
}
