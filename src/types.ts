/** The card's options, their defaults and the size they give the card. */
import type { LovelaceCardConfig } from "./hass";

export interface DoorConfig {
    /** What says whether it is open: a contact sensor, or a garage door itself. A door without has only a lock. */
    door?: string;
    lock?: string;
    /** The battery level of its sensor or its lock. */
    battery?: string;
    /** In place of its device's. */
    name?: string;
}

export type IconMode = "auto" | "custom";

/** The first is the default. */
export const ICON_MODES: IconMode[] = ["auto", "custom"];

export interface DoorsCardConfig extends LovelaceCardConfig {
    title?: string;
    /** `auto` is the state's icon, `custom` the one in `icon`, or none without one. An `icon` without a mode is `custom`. */
    icon_mode?: IconMode;
    icon?: string;
    /** Whether the icon is in the state's colour, as it is by default. */
    icon_color?: boolean;
    doors?: DoorConfig[];
    /** What says whether the doors are to be kept locked, which the card's switch turns. */
    keep_locked?: string;
    /** What says whether anyone is home. */
    presence?: string;
}

export const MAX_DOORS = 6;

/** The doors chosen, without the empty one an editor has just added. */
export function doorsOf(config: DoorsCardConfig): DoorConfig[] {
    return (config.doors ?? []).filter(({ door, lock }) => door || lock);
}

/** A title of only spaces is no title. Left out, the default is. */
export function titleOf(config: DoorsCardConfig, fallback: string): string {
    return String(config.title ?? fallback).trim();
}

export function iconModeOf(config: DoorsCardConfig): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

/** How many doors are side by side: up to three, but four are two and two. */
export function doorsAcross(count: number, index: number): number {
    if (count === 5) return index < 3 ? 3 : 2;
    return count === 4 ? 2 : Math.min(count, 3);
}

// A sections view's row and the gap between two
const ROW_PX = 56;
const ROW_GAP_PX = 8;

/** The card's height follows from the number of its doors alone: four rows for one line of doors, six for two. */
export function sizeOf(config: DoorsCardConfig): { rows: number; height: number } {
    const rows = doorsOf(config).length > 3 ? 6 : 4;
    return { rows, height: rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX };
}

type Test = (value: unknown) => boolean;
const text: Test = (value) => value == null || typeof value === "string";
const flag: Test = (value) => value == null || typeof value === "boolean";
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);

/** The first option the card can't use, so that a mistyped one can't quietly mean the default. */
export function wrongOption(config: DoorsCardConfig): string | undefined {
    const doors: unknown = config.doors;
    const checks: Array<[string, boolean]> = [
        ["icon_mode", config.icon_mode == null || ICON_MODES.includes(config.icon_mode)],
        ["icon", text(config.icon)],
        ["icon_color", flag(config.icon_color)],
        ["doors", doors == null || (Array.isArray(doors) && doors.every(isObject))],
        ["keep_locked", text(config.keep_locked)],
        ["presence", text(config.presence)],
    ];
    const wrong = checks.find(([, right]) => !right)?.[0];
    if (wrong) return wrong;
    const field = (["door", "lock", "battery", "name"] as const).find((name) => config.doors?.some((door) => !text(door[name])));
    return field && `doors.${field}`;
}
