import { describe, expect, it } from "vitest";
import { DAY_MS, changesOf, doorNow, marksOf, merge, positionOf, spansOf, stops, summary, tipLines, turnsOf } from "../src/doors";
import type { Change, Day } from "../src/doors";
import { Viewer } from "../src/format";
import type { HomeAssistant } from "../src/hass";
import type { DoorsCardConfig } from "../src/types";

const NOW = Date.parse("2026-01-15T10:00:00Z");
const MIN = 60_000;
const ago = (minutes: number) => NOW - minutes * MIN;
const change = (minutes: number, state: string): Change => ({ time: ago(minutes), state });

/** A viewer in Helsinki, where NOW is noon. */
const viewer = (language: string) =>
    new Viewer({ locale: { language, time_zone: "server" }, config: { time_zone: "Europe/Helsinki" } } as unknown as HomeAssistant);
const english = viewer("en");

const config: DoorsCardConfig = {
    type: "custom:doors-card",
    keep_locked: "input_boolean.keep_locked",
    presence: "binary_sensor.someone_home",
    doors: [
        { name: "Front door", door: "binary_sensor.front", lock: "lock.front", battery: "sensor.front_battery" },
        { name: "Side door", door: "binary_sensor.side", lock: "lock.side" },
        { name: "Back door", door: "binary_sensor.back" },
        { name: "Garage", door: "cover.garage" },
        { name: "Shed", lock: "lock.shed" },
    ],
};
const [FRONT, SIDE, BACK, GARAGE, SHED] = [0, 1, 2, 3, 4];

type States = Record<string, [string, number]>;

/** The house at night, locked and shut for ten hours, unless told otherwise. A changed state is `[state, minutes ago]`. */
function house(changed: States = {}, options: Partial<DoorsCardConfig> = {}, reader = english) {
    const all: States = {
        "input_boolean.keep_locked": ["on", 600],
        "binary_sensor.someone_home": ["on", 600],
        "binary_sensor.front": ["off", 600],
        "lock.front": ["locked", 600],
        "sensor.front_battery": ["47", 600],
        "binary_sensor.side": ["off", 600],
        "lock.side": ["locked", 600],
        "binary_sensor.back": ["off", 600],
        "cover.garage": ["closed", 600],
        "lock.shed": ["locked", 600],
        ...changed,
    };
    const states = Object.fromEntries(
        Object.entries(all).map(([id, [state, minutes]]) => [
            id,
            { entity_id: id, state, last_changed: new Date(ago(minutes)).toISOString(), attributes: {} },
        ]),
    );
    const history = new Map(Object.entries(all).map(([id, [state, minutes]]) => [id, turnsOf(id, [change(minutes, state)], NOW)]));
    const hass = { states } as unknown as HomeAssistant;
    const chosen = { ...config, ...options };
    const doors = chosen.doors!.map((door) => doorNow(hass, chosen, door, history, NOW, reader));
    return {
        doors,
        texts: doors.map(({ text }) => text),
        colors: doors.map(({ color }) => color),
        header: (missing = 0) => summary(doors, missing, reader),
    };
}

describe("the doors now", () => {
    it("are locked, and one without a lock is closed", () => {
        const { texts, header, doors } = house();
        expect(texts).toEqual(["Locked", "Locked", "Closed", "Closed", "Locked"]);
        expect(header()).toEqual({ text: "Locked", icon: "mdi:lock", color: "success" });
        expect(doors.map(({ facts }) => facts.split("\n"))).toEqual([
            ["Front door", "Closed", "Locked", "Battery 47%"],
            ["Side door", "Closed", "Locked"],
            ["Back door", "Closed"],
            ["Garage", "Closed"],
            ["Shed", "Locked"],
        ]);
    });

    it("are closed, not locked, when none has a lock", () => {
        expect(house({}, { doors: [config.doors![BACK]!] }).header()).toEqual({ text: "Closed", icon: "mdi:door-closed" });
    });

    it.each([
        ["the switch is off", { "input_boolean.keep_locked": ["off", 60] }, {}],
        ["there is no switch", {}, { keep_locked: undefined }],
    ] as [string, States, Partial<DoorsCardConfig>][])("are unlocked without a warning when %s", (_, changed, options) => {
        const { texts, colors, header } = house({ ...changed, "lock.front": ["unlocked", 0.5], "lock.shed": ["unlocked", 59] }, options);
        expect([texts[FRONT], texts[SHED]]).toEqual(["Not locked", "Not locked"]);
        expect([colors[FRONT], colors[SHED]]).toEqual([undefined, undefined]);
        expect(header()).toEqual({ text: "Not locked", icon: "mdi:lock-open-variant" });
    });

    it("are waited for a minute from what started the locking, and then warned about", () => {
        const unlocked: States = { "lock.side": ["unlocked", 60] };
        expect(house({ ...unlocked, "input_boolean.keep_locked": ["on", 0.5] }).header().text).toBe("Locking");
        expect(house({ ...unlocked, "binary_sensor.side": ["off", 0.5] }).header().text).toBe("Locking");
        expect(house({ "lock.side": ["unlocked", 0.5] }).header().text).toBe("Locking");
        expect(house({ "lock.shed": ["unlocked", 0.5] }).header().text).toBe("Locking");
        const late = house({ ...unlocked, "input_boolean.keep_locked": ["on", 2] });
        expect(late.header()).toEqual({ text: "Side door didn't lock", icon: "mdi:lock-alert", color: "warning" });
        expect([late.texts[SIDE], late.colors[SIDE]]).toEqual(["Not locked", "warning"]);
    });

    it("are locking for as long as a lock says so, but no longer than a minute", () => {
        expect(house({ "lock.side": ["locking", 0.5] }, { keep_locked: undefined }).texts[SIDE]).toBe("Locking");
        expect(house({ "lock.side": ["locking", 2] }, { keep_locked: undefined }).texts[SIDE]).toBe("Not locked");
        expect(house({ "lock.side": ["locking", 2] }).colors[SIDE]).toBe("warning");
    });

    it("have a jammed lock before anything else, whether or not they are to be locked", () => {
        const changed: States = { "lock.side": ["jammed", 5], "binary_sensor.side": ["on", 5], "lock.front": ["unlocked", 60] };
        for (const options of [{}, { keep_locked: undefined }]) {
            const { texts, header, doors } = house(changed, options);
            expect(texts[SIDE]).toBe("Lock jammed");
            expect(header()).toEqual({ text: "Side door, lock jammed", icon: "mdi:lock-alert", color: "warning" });
            expect(doors[SIDE]!.facts).toBe("Side door\nOpen 5 min\nLock jammed");
        }
    });

    it("that are open aren't late to lock", () => {
        const { header } = house({ "lock.side": ["unlocked", 60], "binary_sensor.side": ["on", 5] });
        expect(header()).toMatchObject({ text: "Side door open", color: "info" });
    });

    it("tell how long they have been open", () => {
        const open = (minutes: number, reader?: Viewer) => house({ "binary_sensor.back": ["on", minutes] }, {}, reader).texts[BACK];
        expect([0.5, 42, 130, 1500].map((minutes) => open(minutes))).toEqual(["Open", "Open 42 min", "Open 2 h", "Open over a day"]);
        expect(open(42, viewer("fi"))).toBe("Avoinna 42 min");
    });

    it.each([
        ["binary_sensor.someone_home", "off", "on"],
        ["group.family", "not_home", "home"],
        ["person.emma", "Work", "home"],
        ["zone.home", "0", "2"],
    ])("warn when %s is %s", (presence, away, home) => {
        const header = (state: string, open: States) => house({ [presence]: [state, 40], ...open }, { presence }).header();
        const back: States = { "binary_sensor.back": ["on", 42] };
        expect(header(away, back)).toMatchObject({ text: "Back door open and nobody home", color: "warning" });
        expect(header(away, { ...back, "cover.garage": ["open", 1] }).text).toBe("2 doors open and nobody home");
        for (const state of [home, "unavailable", "unknown"])
            expect(header(state, back)).toMatchObject({ text: "Back door open", color: "info" });
    });

    it("tell which way a garage door is going, and don't warn about one that closes after you", () => {
        const away: States = { "binary_sensor.someone_home": ["off", 1] };
        const opening = house({ ...away, "cover.garage": ["opening", 0.1] });
        expect([opening.texts[GARAGE], opening.colors[GARAGE]]).toEqual(["Opening", "warning"]);
        const closing = house({ ...away, "cover.garage": ["closing", 0.1] });
        expect([closing.texts[GARAGE], closing.colors[GARAGE]]).toEqual(["Closing", "info"]);
        expect(closing.header()).toMatchObject({ text: "Garage open", color: "info" });
        expect(closing.doors[GARAGE]).toMatchObject({ open: true, moving: "closing" });
    });

    it("have the most pressing thing about them in the header", () => {
        const late: States = { "lock.front": ["unlocked", 5] };
        const away: States = { "binary_sensor.someone_home": ["off", 40], "binary_sensor.back": ["on", 42] };
        const locking: States = { "lock.side": ["unlocked", 0.5] };
        const open: States = { "binary_sensor.back": ["on", 5] };
        const header = (changed: States, missing = 0) => house(changed).header(missing).text;
        expect(header({ ...late, ...away, ...locking }, 1)).toBe("Front door didn't lock");
        expect(header({ ...away, ...locking }, 1)).toBe("Back door open and nobody home");
        expect(header({ ...locking, ...open }, 1)).toBe("Entity not found");
        expect(header({ ...locking, ...open })).toBe("Locking");
        expect(header({ ...open, "lock.side": ["unavailable", 30] })).toBe("Back door open");
    });

    it("say a low battery only when nothing about the door itself is wrong", () => {
        const front = (changed: States) => house(changed).texts[FRONT];
        expect(front({ "sensor.front_battery": ["20", 5] })).toBe("Battery 20%");
        expect(front({ "sensor.front_battery": ["21", 5] })).toBe("Locked");
        expect(front({ "sensor.front_battery": ["unavailable", 5] })).toBe("Locked");
        expect(front({ "sensor.front_battery": ["15", 5], "lock.front": ["unlocked", 60] })).toBe("Not locked");
    });

    it("are never called locked or closed without data", () => {
        const lock = house({ "lock.side": ["unavailable", 30] });
        expect([lock.texts[SIDE], lock.header().text, lock.header().color]).toEqual(["No data", "No data on one door", undefined]);
        const more = house({ "binary_sensor.back": ["unknown", 30], "lock.shed": ["unavailable", 30] });
        expect([more.texts[BACK], more.texts[SHED], more.header().text]).toEqual(["No data", "No data", "No data on 2 doors"]);
    });

    it("say so when Home Assistant doesn't have them", () => {
        const door = doorNow({ states: {} } as unknown as HomeAssistant, config, config.doors![FRONT]!, new Map(), NOW, english);
        expect(door).toMatchObject({ kind: "missing", text: "Not found", open: undefined, locked: undefined });
        expect([summary([door], 1, english).text, summary([door], 3, english).text]).toEqual(["Entity not found", "3 entities not found"]);
    });
});

describe("the history", () => {
    it("is read from the recorder's short form", () => {
        const answer = {
            "lock.front": [
                { s: "locked", lu: 100 },
                { s: "unlocked", lc: 150.5, lu: 160 },
            ],
        };
        expect(changesOf(answer, "lock.front")).toEqual([
            { time: 100_000, state: "locked" },
            { time: 150_500, state: "unlocked" },
        ]);
        expect(changesOf(answer, "lock.side")).toEqual([]);
    });

    it("keeps the changes the recorder hasn't written yet", () => {
        expect(merge([change(60, "off"), change(30, "on")], [change(30, "on"), change(1, "off")])).toEqual([
            change(60, "off"),
            change(30, "on"),
            change(1, "off"),
        ]);
    });

    it("knows a sensor's, a garage door's and a lock's states", () => {
        const positions = (id: string, states: string[]) => states.map((state) => positionOf(id, state));
        expect(positions("binary_sensor.front", ["on", "off", "unknown"])).toEqual(["open", "shut", "unknown"]);
        expect(positions("cover.garage", ["opening", "open", "closing", "closed", "unavailable"])).toEqual([
            "open",
            "open",
            "open",
            "shut",
            "unknown",
        ]);
        expect(positions("lock.front", ["locked", "unlocked", "locking", "unlocking", "jammed", "open", "unavailable"])).toEqual([
            "locked",
            ...Array<string>(5).fill("unlocked"),
            "unknown",
        ]);
    });

    it("has a garage door open from when it started up until it is down", () => {
        const turns = turnsOf("cover.garage", [change(60, "opening"), change(59, "open"), change(5, "closing"), change(4, "closed")], NOW);
        expect(turns).toEqual([
            { time: ago(60), position: "open" },
            { time: ago(4), position: "shut" },
        ]);
    });

    it("goes on over a short gap in the data, one going on now included", () => {
        const gap = [
            change(60, "on"),
            change(30, "unavailable"),
            change(29, "unknown"),
            change(28, "on"),
            change(10, "off"),
            change(1, "unavailable"),
        ];
        expect(turnsOf("binary_sensor.front", gap, NOW)).toEqual([
            { time: ago(60), position: "open" },
            { time: ago(10), position: "shut" },
        ]);
    });

    it("shows a longer gap", () => {
        const positions = (changes: Change[]) => turnsOf("binary_sensor.front", changes, NOW).map(({ position }) => position);
        expect(positions([change(60, "off"), change(30, "unavailable"), change(27, "off")])).toEqual(["shut", "unknown", "shut"]);
        expect(positions([change(60, "off"), change(3, "unavailable")])).toEqual(["shut", "unknown"]);
    });
});

describe("a day", () => {
    const day = (contact?: Change[], lock?: Change[]): Day => ({
        name: "Front door",
        contact: contact && spansOf(turnsOf("binary_sensor.front", contact, NOW), NOW),
        lock: lock && spansOf(turnsOf("lock.front", lock, NOW), NOW),
    });

    it("is cut to the last 24 hours, and what is before the first change isn't known", () => {
        expect(day([change(2000, "off"), change(60, "on")]).contact).toEqual([
            { from: NOW - DAY_MS, to: ago(60), position: "shut", began: false, ended: true },
            { from: ago(60), to: NOW, position: "open", began: true, ended: false },
        ]);
        expect(day([change(60, "off")]).contact![0]).toMatchObject({ position: "unknown", to: ago(60) });
    });

    it("draws the openings over the locked and the unknown stretches", () => {
        const marks = marksOf(
            day([change(2000, "off"), change(60, "on"), change(50, "off")], [change(2000, "locked"), change(70, "unavailable")]),
        );
        expect(marks.map(({ kind }) => kind)).toEqual(["locked", "unknown", "open"]);
    });

    it("stops the arrow keys at openings, or at the locked stretches of a door with only a lock", () => {
        const lock = [change(2000, "locked"), change(610, "unlocked"), change(300, "locked")];
        expect(stops(day([change(2000, "off"), change(60, "on"), change(50, "off")], lock)).map(({ from }) => from)).toEqual([ago(60)]);
        expect(stops(day(undefined, lock)).map(({ from }) => from)).toEqual([NOW - DAY_MS, ago(300)]);
    });

    it("tells the openings near the pointer, and otherwise how the door stood", () => {
        const door = day(
            [change(2000, "off"), change(600, "on"), change(590, "off"), change(5, "on")],
            [change(2000, "locked"), change(610, "unlocked"), change(300, "unavailable"), change(200, "locked")],
        );
        const tip = (minutes: number, near = 0, reader = english) =>
            // The space before AM and PM is a narrow one, or not, by the browser's version.
            tipLines(door, ago(minutes), near * MIN, reader).map((line) => line.replace(/\s/g, " "));
        expect(tip(595)).toEqual(["Front door open 2:00 AM–2:10 AM"]);
        expect(tip(580, 15)).toEqual(["Front door open 2:00 AM–2:10 AM"]);
        expect(tip(2)).toEqual(["Front door open since 11:55 AM"]);
        expect(tip(700)).toEqual(["Locked until 1:50 AM"]);
        expect(tip(400)).toEqual(["Not locked 1:50 AM–7:00 AM"]);
        expect(tip(250)).toEqual(["No data on the lock 7:00 AM–8:40 AM"]);
        expect(tip(100)).toEqual(["Locked since 8:40 AM"]);
        expect(tip(100, 0, viewer("fi"))).toEqual(["Lukossa klo 8.40 alkaen"]);
        expect(tipLines(day([change(2000, "off")]), ago(9), 0, english)).toEqual(["Closed for the whole 24 hours"]);
        expect(tipLines(day([]), ago(9), 0, english)).toEqual(["No data on the door for the whole 24 hours"]);
        expect(tipLines(day(undefined, [change(2000, "locked")]), ago(9), 0, english)).toEqual(["Locked for the whole 24 hours"]);
    });

    it("counts the openings that don't fit the tooltip", () => {
        const busy = day([change(2000, "off"), ...[60, 58, 56, 54, 52, 50].flatMap((at) => [change(at, "on"), change(at - 0.2, "off")])]);
        expect(tipLines(busy, ago(55), 30 * MIN, viewer("fi"))).toEqual([
            "Front door auki klo 11.00",
            "Front door auki klo 11.02",
            "Front door auki klo 11.04",
            "Front door auki klo 11.06",
            "ja 2 muuta",
        ]);
    });
});
