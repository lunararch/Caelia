export type ControlType = 'licht' | 'verwarming' | 'deurslot' | 'audio';

export interface Control {
    id: string;
    naam: string;
    type: ControlType;
    upc: string;
    kamerId: string;
    x: number;
    y: number;
    omschrijving?: string;
    defaultWaarde: any;
    waarde: any;
}