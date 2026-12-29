import type { CSSProperties, ReactElement } from "react";
import type { PackId, PaletteId, Shape } from "./core.js";
interface Common { palette?: PaletteId; color?: string; size?: number; className?: string; style?: CSSProperties; title?: string }
export interface LetterProps extends Common { text?: string; pack?: PackId; shape?: Shape; animated?: boolean }
export interface WordProps extends Common { text?: string; pack?: PackId }
export interface InitialsProps extends Common { name?: string; pack?: PackId | "any"; shape?: Shape; letters?: 1 | 2; animated?: boolean }
export interface InitialsGroupProps extends Omit<InitialsProps, "name" | "title"> { names?: string[]; max?: number }
export function Letter(props: LetterProps): ReactElement | null;
export function Word(props: WordProps): ReactElement | null;
export function Initials(props: InitialsProps): ReactElement;
export function InitialsGroup(props: InitialsGroupProps): ReactElement;
