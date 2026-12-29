export type PackId = "googly" | "marker" | "pixel" | "blocks";
export type PaletteId = "original" | "ocean" | "sunset" | "mono" | "spring" | "summer" | "autumn" | "winter";
export type Shape = "none" | "circle" | "squircle" | "square";
export interface Options { color?: string; palette?: PaletteId; animated?: boolean; size?: number }
export const CHARS: string[];
export const PACKS: { id: PackId; name: string; about: string; colors: string[] }[];
export const PALETTES: Record<PaletteId, { name: string; colors: string[] | null }>;
export const SHAPES: Shape[];
export function cleanWord(text: string): string;
export function letterSvg(pack: PackId, character: string, options?: Options & { shape?: Shape }): string;
export function wordSvg(pack: PackId, text: string, options?: Options): string;
export function initialsSvg(name: string, options?: Options & { pack?: PackId | "any"; shape?: Shape; letters?: 1 | 2 }): string;
