export type ControlType = 'licht' | 'verwarming' | 'deurslot' | 'audio';

export type ControlValue =
  | { on_off: string; brightness: number }
  | { temperature: number }
  | { locked: boolean }
  | { volume: number; playlist: string }

export interface Control {
    id: string;
    naam: string;
    type: ControlType;
    upc: string;
    kamerId: string;
    x: number;
    y: number;
    omschrijving?: string;
    defaultWaarde: ControlValue;
    waarde: ControlValue;
}