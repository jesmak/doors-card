import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/doors-card";
import { stubConfig } from "../src/doors-card";
import type { DoorsCard } from "../src/doors-card";
import type { HassEntity, HomeAssistant } from "../src/hass";
import type { DoorsCardConfig } from "../src/types";

const NOW = Date.parse("2026-01-15T10:00:00Z");
const MIN = 60_000;
const seconds = (minutesAgo: number) => (NOW - minutesAgo * MIN) / 1000;

const config: DoorsCardConfig = {
    type: "custom:doors-card",
    keep_locked: "input_boolean.keep_locked",
    doors: [
        { name: "Front door", door: "binary_sensor.front", lock: "lock.front" },
        { name: "Back door", door: "binary_sensor.back" },
    ],
};

const ANSWER = {
    "binary_sensor.front": [
        { s: "off", lu: seconds(1440) },
        { s: "on", lu: seconds(600) },
        { s: "off", lu: seconds(598) },
    ],
    "lock.front": [{ s: "locked", lu: seconds(1440) }],
    "binary_sensor.back": [{ s: "off", lu: seconds(1440) }],
};

/** Home Assistant started five minutes ago, so every state looks as old as that. */
const RESTARTED = new Date(NOW - 5 * MIN).toISOString();
const STATES = { "input_boolean.keep_locked": "on", "binary_sensor.front": "off", "lock.front": "locked", "binary_sensor.back": "off" };

const WITHOUT_LOCK = Object.fromEntries(Object.entries(STATES).filter(([id]) => id !== "lock.front"));

let calls: { ws: Record<string, unknown>[]; services: unknown[][] };
let answer: () => Promise<unknown>;

const LOCALE = { language: "en", time_zone: "server", time_format: "24" } as const;
const ZONE = { time_zone: "Europe/Helsinki" };
const entity = (entity_id: string, state: string, last_changed = RESTARTED, attributes = {}): HassEntity => ({
    entity_id,
    state,
    last_changed,
    attributes,
});

const hass = (states: Record<string, string> = STATES, changed = RESTARTED): HomeAssistant => ({
    states: Object.fromEntries(Object.entries(states).map(([id, state]) => [id, entity(id, state, changed)])),
    locale: LOCALE,
    config: ZONE,
    callWS: async <T>(message: Record<string, unknown>) => {
        calls.ws.push(message);
        return (await answer()) as T;
    },
    callService: async (...call) => calls.services.push(call),
});

async function settle(card: DoorsCard) {
    await vi.advanceTimersByTimeAsync(0);
    await card.updateComplete;
}

async function mount(first = hass(), options: Partial<DoorsCardConfig> = {}): Promise<DoorsCard> {
    const card = document.createElement("doors-card") as DoorsCard;
    card.setConfig({ ...config, ...options });
    card.hass = first;
    document.body.append(card);
    await settle(card);
    return card;
}

const all = (card: DoorsCard, selector: string) => [...card.renderRoot.querySelectorAll<HTMLElement>(selector)];
const texts = (card: DoorsCard, selector: string) => all(card, selector).map((part) => part.textContent!.trim());

beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    calls = { ws: [], services: [] };
    answer = async () => ANSWER;
});

afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe("the doors", () => {
    it("are shown with their day from one history request", async () => {
        const card = await mount();
        expect(texts(card, ".look-title")).toEqual(["Doors"]);
        expect(texts(card, ".look-sub")).toEqual(["Locked"]);
        expect(texts(card, ".door .text")).toEqual(["Locked", "Closed"]);
        expect(calls.ws).toHaveLength(1);
        expect(calls.ws[0]!.entity_ids).toEqual(["binary_sensor.front", "lock.front", "binary_sensor.back"]);
        expect(all(card, ".strip")[0]!.querySelectorAll(".open")).toHaveLength(1);
        expect(all(card, ".strip")[1]!.children).toHaveLength(0);
    });

    it("take a new state at once, and time it from then", async () => {
        const card = await mount();
        card.hass = hass({ ...STATES, "binary_sensor.back": "on" }, new Date(NOW).toISOString());
        await settle(card);
        expect(texts(card, ".door .text")[1]).toBe("Open");
        await vi.advanceTimersByTimeAsync(4 * MIN);
        await card.updateComplete;
        expect(texts(card, ".door .text")[1]).toBe("Open 4 min");
        expect(calls.ws).toHaveLength(1);
    });

    it("are timed over a restart from the history", async () => {
        answer = async () => ({
            ...ANSWER,
            "binary_sensor.back": [
                { s: "off", lu: seconds(1440) },
                { s: "on", lu: seconds(42) },
            ],
        });
        const card = await mount(hass({ ...STATES, "binary_sensor.back": "on" }));
        expect(texts(card, ".door .text")[1]).toBe("Open 42 min");
    });

    it("are named after their device when they have no name", async () => {
        const named = { ...hass(), formatEntityName: ({ entity_id }: HassEntity) => `Device of ${entity_id}` };
        const card = await mount(named, { doors: [{ door: "binary_sensor.back" }, { lock: "lock.front" }] });
        expect(texts(card, ".door .name")).toEqual(["Device of binary_sensor.back", "Device of lock.front"]);
    });

    it("open their lock's details, or their sensor's without one", async () => {
        const card = await mount();
        const opened: string[] = [];
        card.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent).detail.entityId));
        for (const door of all(card, ".door")) door.click();
        expect(opened).toEqual(["lock.front", "binary_sensor.back"]);
    });

    it("are never drawn closed without data, or without anything that tells it", async () => {
        const doors = [...config.doors!, { lock: "lock.front" }];
        const card = await mount(hass({ ...STATES, "binary_sensor.back": "unavailable" }), { doors });
        expect(all(card, ".door").map((door) => door.querySelectorAll("svg .shut").length)).toEqual([1, 0, 0]);
        expect(all(card, ".door").map((door) => door.classList.contains("unknown"))).toEqual([false, true, false]);
    });

    it("aren't locked any more once their lock is removed from Home Assistant", async () => {
        const card = await mount();
        const marks = () => [...all(card, ".strip")[0]!.children].map(({ className }) => className);
        expect(marks()).toEqual(["locked", "open"]);
        card.hass = hass(WITHOUT_LOCK);
        await settle(card);
        expect(texts(card, ".door .text")[0]).toBe("Not found");
        expect(all(card, ".door")[0]!.title).toBe("Front door\nClosed\nNo data on the lock");
        await vi.advanceTimersByTimeAsync(4 * MIN);
        await card.updateComplete;
        expect(marks()).toEqual(["locked", "unknown", "open"]);
    });

    it("draw a garage door by how far it is", async () => {
        const panel = async (state: string) => {
            const first = hass({ ...STATES, "cover.garage": state });
            first.states["cover.garage"]!.attributes = { device_class: "garage" };
            const card = await mount(first, { doors: [{ door: "cover.garage" }] });
            return Number(card.renderRoot.querySelector(".leaf")!.getAttribute("height"));
        };
        const [shut, moving, open] = [await panel("closed"), await panel("opening"), await panel("open")];
        expect(shut).toBeGreaterThan(moving);
        expect(moving).toBeGreaterThan(open);
    });
});

describe("the header", () => {
    it("turns the switch, never a lock", async () => {
        const card = await mount();
        all(card, ".look-switch")[0]!.click();
        expect(calls.services).toEqual([["homeassistant", "toggle", { entity_id: "input_boolean.keep_locked" }]]);
    });

    it("has no switch without keep_locked", async () => {
        const card = await mount(hass(), { keep_locked: undefined });
        expect(all(card, ".look-switch")).toHaveLength(0);
    });

    it("has the doors' state in the title's place when the title is hidden", async () => {
        const card = await mount(hass(), { title: " " });
        expect(texts(card, ".look-title")).toEqual(["Locked"]);
        expect(all(card, ".look-sub")).toHaveLength(0);
    });

    it("has the state's icon in its colour, or one of your own, or none", async () => {
        const icon = async (options: Partial<DoorsCardConfig>) => {
            const card = await mount(hass(), options);
            return [all(card, ".look-disc ha-icon")[0]?.getAttribute("icon"), !!all(card, ".look-disc")[0]?.getAttribute("style")];
        };
        expect(await icon({})).toEqual(["mdi:lock", true]);
        expect(await icon({ icon_color: false })).toEqual(["mdi:lock", false]);
        expect(await icon({ icon: "mdi:home" })).toEqual(["mdi:home", true]);
        expect(await icon({ icon_mode: "custom" })).toEqual([undefined, false]);
    });

    it("has the IDs of what is missing behind a button", async () => {
        const card = await mount(hass(WITHOUT_LOCK));
        expect(texts(card, ".look-sub .state")).toEqual(["Entity not found"]);
        expect(texts(card, ".look-sub .look-ids")).toEqual(["lock.front"]);
        const untitled = await mount(hass(WITHOUT_LOCK), { title: " " });
        expect(texts(untitled, ".look-header .look-ids")).toEqual(["lock.front"]);
    });
});

describe("the history", () => {
    it("that can't be read leaves the doors, says so, and is tried again", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        answer = async () => Promise.reject(new Error("no recorder"));
        const card = await mount();
        expect(texts(card, ".door .text")).toEqual(["Locked", "Closed"]);
        expect(texts(card, ".look-message-words")).toEqual(["The last 24 hours are not available right now"]);
        answer = async () => ANSWER;
        await vi.advanceTimersByTimeAsync(MIN / 2);
        await card.updateComplete;
        expect(all(card, ".strip")).toHaveLength(2);
    });

    it("stays when a later read fails, and is tried again in half a minute", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const card = await mount();
        answer = async () => Promise.reject(new Error("no recorder"));
        document.dispatchEvent(new Event("visibilitychange"));
        await settle(card);
        expect(all(card, ".strip")).toHaveLength(2);
        expect(calls.ws).toHaveLength(2);
        await vi.advanceTimersByTimeAsync(MIN / 2);
        expect(calls.ws).toHaveLength(3);
    });

    it("is read again when its view or its page is shown again", async () => {
        const card = await mount();
        card.remove();
        document.body.append(card);
        await settle(card);
        expect(calls.ws).toHaveLength(2);
        document.dispatchEvent(new Event("visibilitychange"));
        await settle(card);
        expect(calls.ws).toHaveLength(3);
    });

    it("is read again only for other doors when the options change", async () => {
        const card = await mount();
        card.setConfig({ ...config, title: "Home" });
        await settle(card);
        expect(calls.ws).toHaveLength(1);
        card.setConfig({ ...config, doors: [config.doors![1]!] });
        await settle(card);
        expect(calls.ws.map(({ entity_ids }) => entity_ids)).toEqual([expect.any(Array), ["binary_sensor.back"]]);
    });

    it("is read for the new doors when they were changed during a read", async () => {
        let give: (value: unknown) => void = () => {};
        answer = () => new Promise((resolve) => (give = resolve));
        const card = await mount();
        card.setConfig({ ...config, doors: [config.doors![1]!] });
        await settle(card);
        answer = async () => ANSWER;
        give(ANSWER);
        await settle(card);
        expect(calls.ws.map(({ entity_ids }) => entity_ids)).toEqual([expect.any(Array), ["binary_sensor.back"]]);
        expect(all(card, ".strip")).toHaveLength(1);
    });
});

describe("the card", () => {
    it("redraws only for its own entities", async () => {
        const card = await mount();
        const render = vi.spyOn(card as unknown as { render(): unknown }, "render");
        const same = card.hass!;
        card.hass = { ...same, states: { ...same.states, "sensor.other": entity("sensor.other", "1") } };
        await settle(card);
        expect(render).not.toHaveBeenCalled();
    });

    it("asks for doors when it has none, and for no history", async () => {
        const card = await mount(hass(), { doors: [{}] });
        expect(texts(card, ".look-message-words")).toEqual(["Add the doors in the card's settings"]);
        expect(all(card, ".look-switch")).toHaveLength(0);
        expect(calls.ws).toHaveLength(0);
    });

    it("refuses what it can't show, and says what it is", () => {
        const card = document.createElement("doors-card") as DoorsCard;
        expect(() => card.setConfig({ ...config, icon_mode: "own" } as unknown as DoorsCardConfig)).toThrow("icon_mode");
        const doors = Array.from({ length: 7 }, (_, index) => ({ lock: `lock.door_${index}` }));
        expect(() => card.setConfig({ ...config, doors })).toThrow("6");
        expect(() => card.setConfig({ ...config, doors: doors.slice(1) })).not.toThrow();
    });

    it("starts in the card picker from the home's own doors and the locks on them, those with a lock first", () => {
        const door = { device_class: "door" };
        const states = {
            "binary_sensor.back": entity("binary_sensor.back", "off", RESTARTED, door),
            "binary_sensor.front": entity("binary_sensor.front", "off", RESTARTED, door),
            "binary_sensor.motion": entity("binary_sensor.motion", "off", RESTARTED, { device_class: "motion" }),
            "lock.front": entity("lock.front", "locked"),
        };
        const entities = { "binary_sensor.front": { device_id: "front" }, "lock.front": { device_id: "front" } };
        expect(stubConfig({ ...hass(), states, entities })).toEqual({
            doors: [{ door: "binary_sensor.front", lock: "lock.front" }, { door: "binary_sensor.back" }],
        });
        expect(stubConfig({ ...hass(), states: { "lock.front": states["lock.front"] } })).toEqual({ doors: [{ lock: "lock.front" }] });
        expect(stubConfig({ ...hass(), states: {} })).toEqual({ doors: [] });
    });
});

describe("the tooltip", () => {
    it("goes through a door's openings with the arrow keys", async () => {
        answer = async () => ({
            ...ANSWER,
            "binary_sensor.front": [
                ...ANSWER["binary_sensor.front"],
                { s: "on", lu: seconds(300) },
                { s: "off", lu: seconds(295) },
                { s: "on", lu: seconds(60) },
                { s: "off", lu: seconds(59) },
            ],
        });
        const card = await mount();
        const press = async (key: string) => {
            all(card, ".strip")[0]!.dispatchEvent(new KeyboardEvent("keydown", { key }));
            await card.updateComplete;
        };
        const seen: string[] = [];
        for (const key of ["ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowRight"]) {
            await press(key);
            seen.push(...texts(card, ".look-tip"));
        }
        const [first, second, last] = ["02:00–02:02", "07:00–07:05", "11:00–11:01"].map((time) => `Front door open ${time}`);
        expect(seen).toEqual([last, second, first, first, second]);
        await press("Escape");
        expect(all(card, ".look-tip")).toHaveLength(0);
    });

    it("of a door with only a lock is about the locked stretch stepped to, also when the day has moved on", async () => {
        answer = async () => ({
            "lock.front": [
                { s: "locked", lu: seconds(1500) },
                { s: "unlocked", lu: seconds(600) },
                { s: "locked", lu: seconds(300) },
            ],
        });
        const card = await mount(hass(), { doors: [{ lock: "lock.front" }] });
        const press = async (key: string) => {
            all(card, ".strip")[0]!.dispatchEvent(new KeyboardEvent("keydown", { key }));
            await card.updateComplete;
            return texts(card, ".look-tip");
        };
        expect(await press("ArrowLeft")).toEqual(["Locked since 07:00"]);
        expect(await press("ArrowLeft")).toEqual(["Locked until 02:00"]);
        await vi.advanceTimersByTimeAsync(MIN / 2);
        await card.updateComplete;
        expect(texts(card, ".look-tip")).toEqual(["Locked until 02:00"]);
        expect(await press("ArrowRight")).toEqual(["Locked since 07:00"]);
    });

    it("goes away when the finger turns out to scroll the page", async () => {
        const card = await mount();
        const strip = all(card, ".strip")[0]!;
        for (const [type, shown] of [
            ["pointerdown", 1],
            ["pointercancel", 0],
        ] as const) {
            strip.dispatchEvent(new MouseEvent(type, { clientX: 0 }));
            await card.updateComplete;
            expect(all(card, ".look-tip")).toHaveLength(shown);
        }
    });

    it("of a strip stays when that strip takes the focus from another", async () => {
        const card = await mount();
        const [front, back] = all(card, ".strip");
        const tap = async (strip: HTMLElement) => {
            strip.dispatchEvent(new MouseEvent("pointerdown", { clientX: 0 }));
            strip.focus();
            await card.updateComplete;
        };
        await tap(front!);
        await tap(back!);
        expect(all(card, ".look-tip")).toHaveLength(1);
        back!.blur();
        await card.updateComplete;
        expect(all(card, ".look-tip")).toHaveLength(0);
    });
});
