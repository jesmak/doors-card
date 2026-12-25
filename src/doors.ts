/** How the doors are now, and what their last 24 hours held. */
import type { Viewer } from "./format";
import { deviceClass, entityName } from "./hass";
import type { HomeAssistant } from "./hass";
import { doorsOf } from "./types";
import type { DoorConfig, DoorsCardConfig } from "./types";

/** What the card makes of a state. A lock on its way isn't locked yet, and a garage door on its way isn't shut. */
export type Position = "open" | "shut" | "locked" | "unlocked" | "unknown";

/** A state from when it began, as Home Assistant has it. */
export interface Change {
    time: number;
    state: string;
}

/** A position from when it began. */
export interface Turn {
    time: number;
    position: Position;
}

/** A stretch in one position inside the shown day. */
export interface Span {
    from: number;
    to: number;
    position: Position;
    /** It began, or ended, inside the day, so that moment is known. */
    began: boolean;
    ended: boolean;
}

type Color = "success" | "warning" | "info";
type Kind = "missing" | "jammed" | "open" | "unknown" | "late" | "locking" | "low" | "locked" | "unlocked" | "shut";

export interface Door {
    name: string;
    kind: Kind;
    text: string;
    color?: Color;
    /** Undefined without data, null without a sensor. */
    open?: boolean | null;
    /** Undefined without data, null without a lock. */
    locked?: boolean | null;
    garage: boolean;
    /** A garage door on its way. */
    moving?: "opening" | "closing";
    /** All that is known of it, for its tooltip. */
    facts: string;
    /** What a click opens. */
    details: string;
}

export interface Summary {
    text: string;
    icon: string;
    color?: Color;
}

/** A door's day, for its strip: its sensor's, its lock's, or both. */
export interface Day {
    name: string;
    contact?: Span[];
    lock?: Span[];
}

export const DAY_MS = 24 * 3_600_000;
const MINUTE_MS = 60_000;
/** How long a lock has to lock itself. One that hasn't by then isn't going to. */
const LOCKING_MS = MINUTE_MS;
/** A sensor may drop out for a minute and come back as it was, and so does everything when Home Assistant restarts. */
const GAP_MS = 3 * MINUTE_MS;
const LOW_BATTERY = 20;
const MAX_TIP_LINES = 4;

/** The entities whose history the strips show. */
export const recorded = (config: DoorsCardConfig): string[] =>
    doorsOf(config)
        .flatMap(({ door, lock }) => [door, lock])
        .filter((id): id is string => !!id);

/** Every entity the card shows something of. */
export const watched = (config: DoorsCardConfig): string[] =>
    [config.keep_locked, config.presence, ...doorsOf(config).flatMap(({ door, lock, battery }) => [door, lock, battery])].filter(
        (id): id is string => !!id,
    );

const isLock = (id: string): boolean => id.startsWith("lock.");

export function positionOf(id: string, state: string): Position {
    if (state === "unavailable" || state === "unknown") return "unknown";
    if (isLock(id)) return state === "locked" ? "locked" : "unlocked";
    if (["on", "open", "opening", "closing"].includes(state)) return "open";
    return state === "off" || state === "closed" ? "shut" : "unknown";
}

/** The changes in a minimal `history/history_during_period` answer. */
export function changesOf(answer: Record<string, { s: string; lc?: number; lu: number }[]>, id: string): Change[] {
    return (answer[id] ?? []).map(({ s, lc, lu }) => ({ time: (lc ?? lu) * 1000, state: s }));
}

/** The recorder's changes, and after them the newer ones Home Assistant handed over before the recorder had them. */
export function merge(fetched: Change[], own: Change[]): Change[] {
    const last = fetched.at(-1)?.time ?? -Infinity;
    return [...fetched, ...own.filter(({ time }) => time > last)];
}

const joined = (turns: Turn[]): Turn[] => turns.filter(({ position }, index) => position !== turns[index - 1]?.position);

/** An entity's turns, without the short gaps in its data, over which the position before them goes on. */
export function turnsOf(id: string, changes: Change[], now: number): Turn[] {
    const all = joined(changes.map(({ time, state }) => ({ time, position: positionOf(id, state) })));
    return joined(
        all.filter(({ time, position }, index) => index === 0 || position !== "unknown" || (all[index + 1]?.time ?? now) - time >= GAP_MS),
    );
}

/** The day that ends at `now` in stretches of one position. The time before the first turn is without data. */
export function spansOf(turns: Turn[], now: number): Span[] {
    const start = now - DAY_MS;
    const all: Turn[] = turns[0] && turns[0].time <= start ? turns : [{ time: start, position: "unknown" }, ...turns];
    return all
        .map(({ time, position }, index) => {
            const next = all[index + 1]?.time;
            return { from: Math.max(time, start), to: next ?? now, position, began: time > start, ended: next !== undefined };
        })
        .filter(({ from, to }) => to > from);
}

/** Whether nobody is home, from a person, a zone's count of people, or anything that is off or away. */
function nobodyHome(hass: HomeAssistant, id: string | undefined): boolean {
    const state = id && hass.states[id]?.state;
    if (!id || !state || state === "unavailable" || state === "unknown") return false;
    if (id.startsWith("zone.")) return Number(state) === 0;
    if (id.startsWith("person.") || id.startsWith("device_tracker.")) return state !== "home";
    return state === "off" || state === "not_home";
}

function openFor(ms: number, viewer: Viewer): string {
    const minutes = Math.floor(ms / MINUTE_MS);
    if (minutes < 1) return viewer.text("door.open");
    if (minutes < 60) return viewer.text("door.open_minutes", { count: minutes });
    return ms < DAY_MS ? viewer.text("door.open_hours", { count: Math.floor(minutes / 60) }) : viewer.text("door.open_days");
}

const isGarage = (hass: HomeAssistant, id: string | undefined): boolean =>
    !!id && deviceClass(hass, id) === (id.startsWith("cover.") ? "garage" : "garage_door");

export const nameOf = (hass: HomeAssistant | undefined, { name, door, lock }: DoorConfig): string =>
    name?.trim() || entityName(hass, door || lock || "");

/** How a door is now. `history` has the turns of what `recorded()` lists, the last one being the position now. */
export function doorNow(
    hass: HomeAssistant,
    config: DoorsCardConfig,
    door: DoorConfig,
    history: Map<string, Turn[]>,
    now: number,
    viewer: Viewer,
): Door {
    // One that Home Assistant no longer has is without data, whatever its history ends in.
    const last = (id: string | undefined) => (id ? (hass.states[id] ? history.get(id)?.at(-1) : undefined) : null);
    const contact = last(door.door);
    const lock = last(door.lock);
    const contactState = door.door ? hass.states[door.door]?.state : undefined;
    const lockState = door.lock ? hass.states[door.lock] : undefined;
    const keep = config.keep_locked ? hass.states[config.keep_locked] : undefined;
    const known = <T>(turn: Turn | null | undefined, position: T) =>
        turn === null ? null : !turn || turn.position === "unknown" ? undefined : turn.position === position;
    const open = known(contact, "open");
    const locked = known(lock, "locked");
    const battery = door.battery ? Number.parseFloat(hass.states[door.battery]?.state ?? "") : NaN;
    const moving = contactState === "opening" || contactState === "closing" ? contactState : undefined;
    const openText = () => (moving ? viewer.text(`door.${moving}`) : openFor(now - contact!.time, viewer));
    const jammed = lockState?.state === "jammed";

    const shown = (): Pick<Door, "kind" | "text" | "color"> => {
        const say = (kind: Kind, key: string, color?: Color) => ({ kind, text: viewer.text(`door.${key}`), color });
        if ([door.door, door.lock].some((id) => id && !hass.states[id])) return say("missing", "not_found");
        if (jammed) return say("jammed", "jammed", "warning");
        if (open) {
            // One that is closing is about to be shut, so it is nothing to warn about.
            const away = moving !== "closing" && nobodyHome(hass, config.presence);
            return { kind: "open", text: openText(), color: away ? "warning" : "info" };
        }
        if (open === undefined) return say("unknown", "no_data");
        if (locked === false) {
            const began = (time: number) => now - time < LOCKING_MS;
            const locking = lockState?.state === "locking" && began(Date.parse(lockState.last_changed));
            // Some locks lock themselves as the door is shut, so the wait starts from the latest of what can start it.
            const waited = keep?.state === "on" && began(Math.max(Date.parse(keep.last_changed), lock!.time, contact?.time ?? 0));
            if (locking || waited) return say("locking", "locking", "info");
            if (keep?.state === "on") return say("late", "unlocked", "warning");
        }
        if (battery <= LOW_BATTERY)
            return { kind: "low", text: viewer.text("door.battery", { level: viewer.percent(battery) }), color: "warning" };
        if (locked === null) return say("shut", "shut");
        if (locked === undefined) return say("unknown", "no_data");
        return locked ? say("locked", "locked", "success") : say("unlocked", "unlocked");
    };

    const facts = [
        nameOf(hass, door),
        open === null ? undefined : open === undefined ? viewer.text("door.door_no_data") : open ? openText() : viewer.text("door.shut"),
        locked === null
            ? undefined
            : viewer.text(`door.${locked === undefined ? "lock_no_data" : jammed ? "jammed" : locked ? "locked" : "unlocked"}`),
        Number.isNaN(battery) ? undefined : viewer.text("door.battery", { level: viewer.percent(battery) }),
    ];
    return {
        name: nameOf(hass, door),
        ...shown(),
        open,
        locked,
        moving,
        garage: isGarage(hass, door.door),
        facts: facts.filter(Boolean).join("\n"),
        details: (door.lock || door.door)!,
    };
}

/** The doors in one line, the most pressing thing first. */
export function summary(doors: Door[], missing: number, viewer: Viewer): Summary {
    /** A text about one door by its name, or about several by their number. */
    const about = (key: string, { length, 0: first }: Door[]) =>
        length === 1 ? viewer.text(`summary.${key}_one`, { name: first!.name }) : viewer.text(`summary.${key}_many`, { count: length });
    const of = (kind: Kind) => doors.filter((door) => door.kind === kind);
    const jammed = of("jammed");
    if (jammed.length) return { text: about("jammed", jammed), icon: "mdi:lock-alert", color: "warning" };
    const late = of("late");
    if (late.length) return { text: about("late", late), icon: "mdi:lock-alert", color: "warning" };
    const open = of("open");
    const away = open.filter(({ color }) => color === "warning");
    if (away.length) return { text: about("away", away), icon: "mdi:door-open", color: "warning" };
    if (missing) {
        return {
            text: viewer.text(missing === 1 ? "summary.missing_one" : "summary.missing_many", { count: missing }),
            icon: "mdi:help-circle-outline",
        };
    }
    if (of("locking").length) return { text: viewer.text("summary.locking"), icon: "mdi:lock-clock", color: "info" };
    if (open.length) return { text: about("open", open), icon: "mdi:door-open", color: "info" };
    const unknown = doors.filter((door) => door.open === undefined || door.locked === undefined);
    if (unknown.length) return { text: about("unknown", unknown), icon: "mdi:help-circle-outline" };
    if (doors.every((door) => door.locked === null)) return { text: viewer.text("summary.shut"), icon: "mdi:door-closed" };
    return doors.every((door) => door.locked !== false)
        ? { text: viewer.text("summary.locked"), icon: "mdi:lock", color: "success" }
        : { text: viewer.text("summary.unlocked"), icon: "mdi:lock-open-variant" };
}

export const openings = (day: Day): Span[] => (day.contact ?? []).filter(({ position }) => position === "open");

/** What the arrow keys stop at: a door's openings, or the locked stretches of one with only a lock. */
export const stops = (day: Day): Span[] => (day.contact ? openings(day) : (day.lock ?? []).filter(({ position }) => position === "locked"));

/** What a strip's tooltip says of a moment: the openings `near` it, or else how the door stood then. */
export function tipLines(day: Day, time: number, near: number, viewer: Viewer): string[] {
    const line = (key: string, span: Span): string => {
        const { began, ended } = span;
        const [from, to] = [viewer.clock(span.from), viewer.clock(span.to)];
        const when = !began && !ended ? "all" : !began ? "until" : !ended ? "since" : from === to ? "at" : "between";
        return viewer.text(`day.${key}`, { name: day.name, when: viewer.text(`day.when_${when}`, { from, to }) });
    };
    const hits = openings(day).filter(({ from, to }) => time >= from - near && time <= to + near);
    if (hits.length) {
        const more = hits.length - MAX_TIP_LINES;
        const lines = hits.slice(0, MAX_TIP_LINES).map((span) => line("open", span));
        return more > 0 ? [...lines, viewer.text("day.more", { count: more })] : lines;
    }
    // Two stretches meet at one moment, and it belongs to the one that begins then, where the arrow keys stop.
    const at = (spans: Span[] | undefined) => spans?.filter(({ from, to }) => time >= from && time <= to).at(-1);
    const contact = at(day.contact);
    const lock = at(day.lock);
    if (contact?.position === "unknown") return [line("door_no_data", contact)];
    if (lock) return [line(lock.position === "unknown" ? "lock_no_data" : lock.position, lock)];
    return contact ? [line("shut", contact)] : [];
}

/** What a strip draws of a day, the openings last, over the rest. */
export function marksOf(day: Day): { kind: "locked" | "unknown" | "open"; span: Span }[] {
    const all = [...(day.lock ?? []), ...(day.contact ?? [])];
    return (["locked", "unknown", "open"] as const).flatMap((kind) =>
        all.filter(({ position }) => position === kind).map((span) => ({ kind, span })),
    );
}
